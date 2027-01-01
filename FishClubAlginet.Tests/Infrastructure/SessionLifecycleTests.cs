namespace FishClubAlginet.Tests.Infrastructure;

public class SessionLifecycleTests
{
    private const string TestIssuer = "FishClubAlginet.Tests";
    private sealed class Clock : TimeProvider
    {
        public DateTimeOffset Now = DateTimeOffset.UtcNow;
        public override DateTimeOffset GetUtcNow() => Now;
    }

    [Theory]
    [InlineData(599, true)]
    [InlineData(600, false)]
    public async Task MemberLinkExpiresAndCannotBeReused(int seconds, bool valid)
    {
        using var h = TestHarness.Create();
        var (user, _) = await h.CreateUserAsync("member", "member@example.org", "Fisherman");
        var clock = new Clock();
        var sender = new Mock<IAccessEmailSender>();
        var tokens = new List<string>();
        sender.Setup(s => s.SendAsync(user.Email!, It.IsAny<Uri>(), It.IsAny<CancellationToken>()))
            .Callback<string, Uri, CancellationToken>((_, uri, _) => tokens.Add(uri.Fragment.Split('=')[1]))
            .Returns(Task.CompletedTask);
        var links = new MemberLinks(h.Db, h.UserManager, h.AuthService, sender.Object, clock);
        var origin = new Uri("https://club.example.org");
        await links.Request(user.Email!, origin);
        Assert.Empty(tokens);
        h.Db.Fishermen.Add(new Fisherman { Id = 1, UserId = user.Id });
        var duplicate = new Fisherman { Id = 2, UserId = user.Id };
        h.Db.Fishermen.Add(duplicate);
        await h.Db.SaveChangesAsync();
        await links.Request(user.Email!, origin);
        Assert.Empty(tokens);
        h.Db.Fishermen.Remove(duplicate);
        await h.Db.SaveChangesAsync();
        await links.Request(user.Email!, origin);
        await links.Request(user.Email!, origin);
        Assert.Single(tokens);
        clock.Now = clock.Now.AddMinutes(1);
        await links.Request(user.Email!, origin);
        Assert.Equal(2, tokens.Count);
        Assert.Null(await links.Confirm(tokens[0]));
        clock.Now = clock.Now.AddSeconds(seconds);
        Assert.Equal(valid, await links.Confirm(tokens[1]) != null);
        Assert.Null(await links.Confirm(tokens[1]));
        clock.Now = clock.Now.AddMinutes(1);
        await links.Request(user.Email!, origin);
        await h.UserManager.UpdateSecurityStampAsync(user);
        Assert.Null(await links.Confirm(tokens.Last()));
        await h.RoleManager.CreateAsync(new IdentityRole("Admin"));
        await h.UserManager.AddToRoleAsync(user, "Admin");
        clock.Now = clock.Now.AddMinutes(1);
        await links.Request(user.Email!, origin);
        Assert.Equal(3, tokens.Count);
    }
    private const string TestAudience = "FishClubAlginet.Tests.Client";

    [Fact]
    public async Task BlockingUser_ShouldRejectLogin_AndRevokePreviouslyIssuedJwts_EvenAfterUnblocking_WhileAllowingNewLogin()
    {
        // Arrange
        using var harness = TestHarness.Create();
        var (user, login) = await harness.CreateUserAsync("member", "member@example.test", ApplicationConstants.Roles.Fisherman);
        var initialSecurityStamp = user.SecurityStamp;

        // Act & Assert 1: Login before block issues valid JWT with hashed version claim (never raw stamp)
        var tokenBeforeBlock = await harness.AuthService.LoginAsync(login);
        tokenBeforeBlock.Should().NotBeNullOrWhiteSpace();
        AssertTokenDoesNotRevealSecurityStamp(tokenBeforeBlock!, initialSecurityStamp!);

        var principalBeforeBlock = harness.ValidateJwtWithMapInboundClaimsDisabled(tokenBeforeBlock!);
        principalBeforeBlock.FindFirst("role")?.Value.Should().Be(ApplicationConstants.Roles.Fisherman);
        principalBeforeBlock.FindFirst(ApplicationConstants.Authentication.SecurityStampVersionClaimType)?.Value
            .Should().NotBeNullOrWhiteSpace();
        (await harness.TokenSessionValidator.IsSessionValidAsync(principalBeforeBlock)).Should().BeTrue();

        // Act & Assert 2: Blocking locks user, rotates SecurityStamp, rejects login and revokes existing JWT
        var blockResult = await harness.UserManagementService.BlockUserAsync(user.Id);
        blockResult.Succeeded.Should().BeTrue();
        (await harness.UserManager.IsLockedOutAsync(user)).Should().BeTrue();
        user.SecurityStamp.Should().NotBeNullOrWhiteSpace();
        user.SecurityStamp.Should().NotBe(initialSecurityStamp);

        (await harness.AuthService.LoginAsync(login)).Should().BeNull();
        (await harness.TokenSessionValidator.IsSessionValidAsync(principalBeforeBlock)).Should().BeFalse();

        // Act & Assert 3: Unblocking keeps pre-block JWT permanently revoked, but allows fresh login
        var stampAfterBlock = user.SecurityStamp;
        var unblockResult = await harness.UserManagementService.UnblockUserAsync(user.Id);
        unblockResult.Succeeded.Should().BeTrue();
        (await harness.UserManager.IsLockedOutAsync(user)).Should().BeFalse();
        user.SecurityStamp.Should().Be(stampAfterBlock);
        user.SecurityStamp.Should().NotBe(initialSecurityStamp);

        (await harness.TokenSessionValidator.IsSessionValidAsync(principalBeforeBlock)).Should().BeFalse();

        var tokenAfterUnblock = await harness.AuthService.LoginAsync(login);
        tokenAfterUnblock.Should().NotBeNullOrWhiteSpace();
        AssertTokenDoesNotRevealSecurityStamp(tokenAfterUnblock!, user.SecurityStamp!);

        var principalAfterUnblock = harness.ValidateJwtWithMapInboundClaimsDisabled(tokenAfterUnblock!);
        (await harness.TokenSessionValidator.IsSessionValidAsync(principalAfterUnblock)).Should().BeTrue();

        principalAfterUnblock.FindFirst(ApplicationConstants.Authentication.SecurityStampVersionClaimType)?.Value
            .Should().NotBe(principalBeforeBlock.FindFirst(ApplicationConstants.Authentication.SecurityStampVersionClaimType)?.Value);
    }

    [Fact]
    public async Task BlockingUser_ShouldRevokeAllPreviouslyIssuedJwts_EvenAfterUnblocking()
    {
        // Arrange
        using var harness = TestHarness.Create();
        var (user, login) = await harness.CreateUserAsync("multi", "multi@example.test");

        var firstToken = await harness.AuthService.LoginAsync(login);
        var secondToken = await harness.AuthService.LoginAsync(login);
        firstToken.Should().NotBeNullOrWhiteSpace();
        secondToken.Should().NotBeNullOrWhiteSpace();

        var firstPrincipal = harness.ValidateJwtWithMapInboundClaimsDisabled(firstToken!);
        var secondPrincipal = harness.ValidateJwtWithMapInboundClaimsDisabled(secondToken!);

        (await harness.TokenSessionValidator.IsSessionValidAsync(firstPrincipal)).Should().BeTrue();
        (await harness.TokenSessionValidator.IsSessionValidAsync(secondPrincipal)).Should().BeTrue();

        // Act: Block then unblock
        (await harness.UserManagementService.BlockUserAsync(user.Id)).Succeeded.Should().BeTrue();
        (await harness.TokenSessionValidator.IsSessionValidAsync(firstPrincipal)).Should().BeFalse();
        (await harness.TokenSessionValidator.IsSessionValidAsync(secondPrincipal)).Should().BeFalse();

        (await harness.UserManagementService.UnblockUserAsync(user.Id)).Succeeded.Should().BeTrue();

        // Assert: All tokens issued before block remain invalid after unblock
        (await harness.TokenSessionValidator.IsSessionValidAsync(firstPrincipal)).Should().BeFalse();
        (await harness.TokenSessionValidator.IsSessionValidAsync(secondPrincipal)).Should().BeFalse();
    }

    [Fact]
    public async Task BlockUserAsync_WhenUserHasLockoutDisabled_ShouldEnableLockoutAndRejectLoginAndPriorJwt()
    {
        // Arrange
        using var harness = TestHarness.Create();
        var (user, login) = await harness.CreateUserAsync("nolock", "nolock@example.test");
        (await harness.UserManager.SetLockoutEnabledAsync(user, false)).Succeeded.Should().BeTrue();

        var tokenBeforeBlock = await harness.AuthService.LoginAsync(login);
        tokenBeforeBlock.Should().NotBeNullOrWhiteSpace();
        var principalBeforeBlock = harness.ValidateJwtWithMapInboundClaimsDisabled(tokenBeforeBlock!);

        // Act
        var blockResult = await harness.UserManagementService.BlockUserAsync(user.Id);

        // Assert
        blockResult.Succeeded.Should().BeTrue();
        (await harness.UserManager.IsLockedOutAsync(user)).Should().BeTrue();
        (await harness.AuthService.LoginAsync(login)).Should().BeNull();
        (await harness.TokenSessionValidator.IsSessionValidAsync(principalBeforeBlock)).Should().BeFalse();
    }

    [Fact]
    public async Task BlockUserAsync_ShouldRotateSecurityStampAndSetLockoutAtomically_InSingleUpdateCall()
    {
        // Arrange
        var userStoreMock = new Mock<IUserStore<IdentityUser>>();
        var userManagerMock = new Mock<UserManager<IdentityUser>>(
            userStoreMock.Object, null!, null!, null!, null!, null!, null!, null!, null!);

        var initialStamp = "initial-security-stamp";
        var user = new IdentityUser
        {
            Id = "user-atomic-1",
            UserName = "atomic@example.test",
            Email = "atomic@example.test",
            LockoutEnabled = false,
            LockoutEnd = null,
            SecurityStamp = initialStamp
        };

        bool? observedLockoutEnabled = null;
        DateTimeOffset? observedLockoutEnd = null;
        string? observedSecurityStamp = null;

        userManagerMock.Setup(m => m.FindByIdAsync(user.Id)).ReturnsAsync(user);
        userManagerMock.Setup(m => m.UpdateAsync(user))
            .Callback<IdentityUser>(u =>
            {
                observedLockoutEnabled = u.LockoutEnabled;
                observedLockoutEnd = u.LockoutEnd;
                observedSecurityStamp = u.SecurityStamp;
            })
            .ReturnsAsync(IdentityResult.Success);

        var service = new UserManagementService(userManagerMock.Object);

        // Act
        var result = await service.BlockUserAsync(user.Id);

        // Assert
        result.Succeeded.Should().BeTrue();
        observedLockoutEnabled.Should().BeTrue();
        observedLockoutEnd.Should().Be(DateTimeOffset.MaxValue);
        observedSecurityStamp.Should().NotBeNullOrWhiteSpace();
        observedSecurityStamp.Should().NotBe(initialStamp);

        userManagerMock.Verify(m => m.UpdateAsync(user), Times.Once);
        userManagerMock.Verify(m => m.SetLockoutEndDateAsync(It.IsAny<IdentityUser>(), It.IsAny<DateTimeOffset?>()), Times.Never);
        userManagerMock.Verify(m => m.UpdateSecurityStampAsync(It.IsAny<IdentityUser>()), Times.Never);
    }

    [Fact]
    public async Task BlockUserAsync_WhenAtomicUpdateFails_ShouldRestoreUserState()
    {
        // Arrange
        var userStoreMock = new Mock<IUserStore<IdentityUser>>();
        var userManagerMock = new Mock<UserManager<IdentityUser>>(
            userStoreMock.Object, null!, null!, null!, null!, null!, null!, null!, null!);

        var initialStamp = "initial-security-stamp";
        var user = new IdentityUser
        {
            Id = "user-atomic-fail",
            UserName = "atomic-fail@example.test",
            Email = "atomic-fail@example.test",
            LockoutEnabled = false,
            LockoutEnd = null,
            SecurityStamp = initialStamp
        };

        userManagerMock.Setup(m => m.FindByIdAsync(user.Id)).ReturnsAsync(user);
        userManagerMock.Setup(m => m.UpdateAsync(user))
            .ReturnsAsync(IdentityResult.Failed(new IdentityError
            {
                Code = "ConcurrencyFailure",
                Description = "Optimistic concurrency failure."
            }));

        var service = new UserManagementService(userManagerMock.Object);

        // Act
        var result = await service.BlockUserAsync(user.Id);

        // Assert
        result.Succeeded.Should().BeFalse();
        user.LockoutEnabled.Should().BeFalse();
        user.LockoutEnd.Should().BeNull();
        user.SecurityStamp.Should().Be(initialStamp);
    }

    [Fact]
    public async Task TokenSessionValidator_ShouldRejectMissingRawTamperedOrMismatchedSubjectClaims()
    {
        // Arrange
        using var harness = TestHarness.Create();
        var (user, _) = await harness.CreateUserAsync("claims", "claims@example.test");
        var currentStamp = await harness.UserManager.GetSecurityStampAsync(user);
        var validHash = SecurityStampVersionHasher.ComputeHash(user.Id, currentStamp!);

        var missingVersionPrincipal = new ClaimsPrincipal(new ClaimsIdentity(
        [
            new Claim(JwtRegisteredClaimNames.Sub, user.Id),
            new Claim(ClaimTypes.NameIdentifier, user.Id)
        ], "Bearer"));

        var rawStampPrincipal = new ClaimsPrincipal(new ClaimsIdentity(
        [
            new Claim(JwtRegisteredClaimNames.Sub, user.Id),
            new Claim(ClaimTypes.NameIdentifier, user.Id),
            new Claim(ApplicationConstants.Authentication.SecurityStampVersionClaimType, currentStamp!)
        ], "Bearer"));

        var tamperedVersionPrincipal = new ClaimsPrincipal(new ClaimsIdentity(
        [
            new Claim(JwtRegisteredClaimNames.Sub, user.Id),
            new Claim(ClaimTypes.NameIdentifier, user.Id),
            new Claim(ApplicationConstants.Authentication.SecurityStampVersionClaimType, "tampered-version")
        ], "Bearer"));

        var mismatchedSubjectPrincipal = new ClaimsPrincipal(new ClaimsIdentity(
        [
            new Claim(JwtRegisteredClaimNames.Sub, user.Id),
            new Claim(ClaimTypes.NameIdentifier, "other-user-id"),
            new Claim(ApplicationConstants.Authentication.SecurityStampVersionClaimType, validHash)
        ], "Bearer"));

        // Act & Assert
        (await harness.TokenSessionValidator.IsSessionValidAsync(null)).Should().BeFalse();
        (await harness.TokenSessionValidator.IsSessionValidAsync(missingVersionPrincipal)).Should().BeFalse();
        (await harness.TokenSessionValidator.IsSessionValidAsync(rawStampPrincipal)).Should().BeFalse();
        (await harness.TokenSessionValidator.IsSessionValidAsync(tamperedVersionPrincipal)).Should().BeFalse();
        (await harness.TokenSessionValidator.IsSessionValidAsync(mismatchedSubjectPrincipal)).Should().BeFalse();
    }

    [Fact]
    public void SecurityStampVersionHasher_ShouldBindToUserIdAndNeverRevealRawStamp()
    {
        // Arrange
        const string stamp = "S3CR3T-STAMP-VALUE-123456";

        // Act
        var hashUserA = SecurityStampVersionHasher.ComputeHash("user-a", stamp);
        var hashUserB = SecurityStampVersionHasher.ComputeHash("user-b", stamp);

        // Assert
        hashUserA.Should().NotBeNullOrWhiteSpace();
        hashUserA.Should().NotBe(stamp);
        hashUserA.Should().NotContain(stamp);
        hashUserA.Should().NotBe(hashUserB);

        SecurityStampVersionHasher.Verify("user-a", stamp, hashUserA).Should().BeTrue();
        SecurityStampVersionHasher.Verify("user-b", stamp, hashUserA).Should().BeFalse();
        SecurityStampVersionHasher.Verify("user-a", "other-stamp", hashUserA).Should().BeFalse();
        SecurityStampVersionHasher.Verify("user-a", stamp, stamp).Should().BeFalse();
    }

    private static void AssertTokenDoesNotRevealSecurityStamp(string jwt, string rawSecurityStamp)
    {
        var handler = new JwtSecurityTokenHandler();
        var parsed = handler.ReadJwtToken(jwt);

        jwt.Should().NotContain(rawSecurityStamp);
        parsed.RawPayload.Should().NotContain(rawSecurityStamp);
        Base64UrlEncoder.Decode(parsed.RawPayload).Should().NotContain(rawSecurityStamp);
        parsed.Claims.Select(c => c.Value).Should().NotContain(v => v.Contains(rawSecurityStamp, StringComparison.Ordinal));
    }

    private sealed class TestHarness : IDisposable
    {
        private readonly ServiceProvider _provider;
        private readonly IServiceScope _scope;
        private readonly string _secretKey;

        public UserManager<IdentityUser> UserManager { get; }
        public RoleManager<IdentityRole> RoleManager { get; }
        public AppDbContext Db => _scope.ServiceProvider.GetRequiredService<AppDbContext>();
        public AuthService AuthService { get; }
        public UserManagementService UserManagementService { get; }
        public TokenSessionValidator TokenSessionValidator { get; }

        private TestHarness(ServiceProvider provider, IServiceScope scope, string secretKey)
        {
            _provider = provider;
            _scope = scope;
            _secretKey = secretKey;

            UserManager = scope.ServiceProvider.GetRequiredService<UserManager<IdentityUser>>();
            RoleManager = scope.ServiceProvider.GetRequiredService<RoleManager<IdentityRole>>();

            var config = new ConfigurationBuilder().AddInMemoryCollection(new Dictionary<string, string?>
            {
                ["JwtSettings:SecretKey"] = secretKey,
                ["JwtSettings:Issuer"] = TestIssuer,
                ["JwtSettings:Audience"] = TestAudience,
                ["JwtSettings:DurationInMinutes"] = "60"
            }).Build();

            AuthService = new AuthService(UserManager, config);
            UserManagementService = new UserManagementService(UserManager);
            TokenSessionValidator = new TokenSessionValidator(UserManager);
        }

        public static TestHarness Create()
        {
            var services = new ServiceCollection();
            services.AddLogging();
            services.AddDbContext<AppDbContext>(o => o.UseInMemoryDatabase($"SessionLifecycle_{Guid.NewGuid()}"));
            services.AddIdentityCore<IdentityUser>(options =>
                {
                    options.Password.RequireDigit = false;
                    options.Password.RequiredLength = 6;
                    options.Password.RequireNonAlphanumeric = false;
                    options.Password.RequireUppercase = false;
                    options.Password.RequireLowercase = false;
                })
                .AddRoles<IdentityRole>()
                .AddEntityFrameworkStores<AppDbContext>();

            var provider = services.BuildServiceProvider();
            var scope = provider.CreateScope();
            var secretKey = Convert.ToBase64String(RandomNumberGenerator.GetBytes(32));

            return new TestHarness(provider, scope, secretKey);
        }

        public async Task<(IdentityUser User, LoginDto Login)> CreateUserAsync(
            string userName,
            string email,
            string? role = null)
        {
            var user = new IdentityUser { UserName = userName, Email = email };
            var login = new LoginDto { UserName = userName, Password = $"{Guid.NewGuid()}Aa1!" };

            var createResult = await UserManager.CreateAsync(user, login.Password);
            createResult.Succeeded.Should().BeTrue();

            if (!string.IsNullOrWhiteSpace(role))
            {
                if (!await RoleManager.RoleExistsAsync(role))
                {
                    (await RoleManager.CreateAsync(new IdentityRole(role))).Succeeded.Should().BeTrue();
                }

                (await UserManager.AddToRoleAsync(user, role)).Succeeded.Should().BeTrue();
            }

            return (user, login);
        }

        public ClaimsPrincipal ValidateJwtWithMapInboundClaimsDisabled(string jwt)
        {
            var handler = new JwtSecurityTokenHandler
            {
                MapInboundClaims = false
            };

            var validationParameters = new TokenValidationParameters
            {
                ValidateIssuer = true,
                ValidateAudience = true,
                ValidateLifetime = true,
                ValidateIssuerSigningKey = true,
                ValidIssuer = TestIssuer,
                ValidAudience = TestAudience,
                IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(_secretKey)),
                RoleClaimType = "role",
                NameClaimType = JwtRegisteredClaimNames.Email
            };

            return handler.ValidateToken(jwt, validationParameters, out _);
        }

        public void Dispose()
        {
            _scope.Dispose();
            _provider.Dispose();
        }
    }
}
