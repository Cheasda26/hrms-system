package kh.com.ardb.hrms.host.auth;

import kh.com.ardb.hrms.host.auth.dto.AuthUserDto;
import kh.com.ardb.hrms.host.auth.dto.LoginRequest;
import kh.com.ardb.hrms.host.auth.dto.LoginResponse;
import kh.com.ardb.hrms.host.common.UnauthorizedException;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthService {

    private final UserAccountRepository userAccountRepository;
    private final JwtService jwtService;
    private final PasswordEncoder passwordEncoder = new BCryptPasswordEncoder();

    public AuthService(UserAccountRepository userAccountRepository, JwtService jwtService) {
        this.userAccountRepository = userAccountRepository;
        this.jwtService = jwtService;
    }

    @Transactional(readOnly = true)
    public LoginResponse login(LoginRequest request) {
        UserAccount account = userAccountRepository
                .findByUsername(request.username())
                .filter(UserAccount::isActive)
                .filter(user -> passwordEncoder.matches(request.password(), user.getPasswordHash()))
                .orElseThrow(() -> new UnauthorizedException("INVALID_CREDENTIALS", "Invalid username or password"));

        String accessToken = jwtService.generateToken(account);
        AuthUserDto userDto = new AuthUserDto(
                account.getId(),
                account.getUsername(),
                account.getFullName(),
                account.getRoleList(),
                account.getPermissionList());

        return new LoginResponse(accessToken, "Bearer", jwtService.getExpirationSeconds(), userDto);
    }
}
