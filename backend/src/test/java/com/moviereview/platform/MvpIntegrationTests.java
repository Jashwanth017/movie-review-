package com.moviereview.platform;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.moviereview.platform.entity.Genre;
import com.moviereview.platform.entity.Movie;
import com.moviereview.platform.entity.Role;
import com.moviereview.platform.entity.User;
import com.moviereview.platform.repository.GenreRepository;
import com.moviereview.platform.repository.MovieRepository;
import com.moviereview.platform.repository.ReviewRepository;
import com.moviereview.platform.repository.RoleRepository;
import com.moviereview.platform.repository.UserRepository;
import java.util.Set;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class MvpIntegrationTests {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private RoleRepository roleRepository;

    @Autowired
    private GenreRepository genreRepository;

    @Autowired
    private MovieRepository movieRepository;

    @Autowired
    private ReviewRepository reviewRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    private Role userRole;
    private Role adminRole;

    @BeforeEach
    void setUp() {
        reviewRepository.deleteAll();
        movieRepository.deleteAll();
        genreRepository.deleteAll();
        userRepository.deleteAll();
        roleRepository.deleteAll();

        userRole = new Role();
        userRole.setName("USER");
        userRole = roleRepository.save(userRole);

        adminRole = new Role();
        adminRole.setName("ADMIN");
        adminRole = roleRepository.save(adminRole);
    }

    @Test
    void authFlowShouldRegisterAndLoginUser() throws Exception {
        mockMvc.perform(post("/api/v1/auth/register")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"name\":\"john\",\"email\":\"john@test.com\",\"password\":\"Password@123\"}"))
            .andExpect(status().isCreated());

        MvcResult loginResult = mockMvc.perform(post("/api/v1/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"email\":\"john@test.com\",\"password\":\"Password@123\"}"))
            .andExpect(status().isOk())
            .andReturn();

        String loginResponse = loginResult.getResponse().getContentAsString();
        String refreshToken = objectMapper.readTree(loginResponse).get("refreshToken").asText();

        mockMvc.perform(post("/api/v1/auth/refresh")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"refreshToken\":\"" + refreshToken + "\"}"))
            .andExpect(status().isOk());
    }

    @Test
    void movieCrudAndListFilterFlowShouldWorkForAdmin() throws Exception {
        createUser("admin@test.com", "Password@123", adminRole);
        String adminToken = loginAndGetToken("admin@test.com", "Password@123");

        Genre genre = new Genre();
        genre.setName("Action");
        genre = genreRepository.save(genre);

        MvcResult createResult = mockMvc.perform(post("/api/v1/admin/movies")
                .header("Authorization", "Bearer " + adminToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {
                      \"title\":\"Inception\",
                      \"description\":\"A mind-bending thriller movie\",
                      \"releaseYear\":2010,
                      \"language\":\"English\",
                      \"runtimeMinutes\":148,
                      \"genreIds\":[%d]
                    }
                    """.formatted(genre.getId())))
            .andExpect(status().isCreated())
            .andReturn();

        Long movieId = objectMapper.readTree(createResult.getResponse().getContentAsString()).get("id").asLong();

        mockMvc.perform(get("/api/v1/movies?page=0&size=3&query=cept&year=2010&genreId=" + genre.getId()))
            .andExpect(status().isOk());

        mockMvc.perform(put("/api/v1/admin/movies/{movieId}", movieId)
                .header("Authorization", "Bearer " + adminToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {
                      \"title\":\"Inception Updated\",
                      \"description\":\"Updated description\",
                      \"releaseYear\":2010,
                      \"language\":\"English\",
                      \"runtimeMinutes\":149,
                      \"genreIds\":[%d]
                    }
                    """.formatted(genre.getId())))
            .andExpect(status().isOk());

        mockMvc.perform(delete("/api/v1/admin/movies/{movieId}", movieId)
                .header("Authorization", "Bearer " + adminToken))
            .andExpect(status().isNoContent());

        mockMvc.perform(patch("/api/v1/admin/movies/{movieId}/restore", movieId)
                .header("Authorization", "Bearer " + adminToken))
            .andExpect(status().isOk());
    }

    @Test
    void reviewCreateUpdateDeleteAndOneReviewRuleShouldWork() throws Exception {
        createUser("reviewer@test.com", "Password@123", userRole);
        String userToken = loginAndGetToken("reviewer@test.com", "Password@123");

        Movie movie = new Movie();
        movie.setTitle("Interstellar");
        movie.setReleaseYear(2014);
        movie = movieRepository.save(movie);

        String createBody = "{\"rating\":9,\"reviewText\":\"Excellent movie with amazing visuals and story depth\"}";

        mockMvc.perform(post("/api/v1/movies/{movieId}/reviews", movie.getId())
                .header("Authorization", "Bearer " + userToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(createBody))
            .andExpect(status().isCreated());

        mockMvc.perform(post("/api/v1/movies/{movieId}/reviews", movie.getId())
                .header("Authorization", "Bearer " + userToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(createBody))
            .andExpect(status().isBadRequest());

        mockMvc.perform(put("/api/v1/movies/{movieId}/reviews/me", movie.getId())
                .header("Authorization", "Bearer " + userToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"rating\":8,\"reviewText\":\"Updated review text with enough characters here\"}"))
            .andExpect(status().isOk());

        mockMvc.perform(delete("/api/v1/movies/{movieId}/reviews/me", movie.getId())
                .header("Authorization", "Bearer " + userToken))
            .andExpect(status().isNoContent());
    }

    @Test
    void adminModerationShouldHideUnhideAndHardDeleteReview() throws Exception {
        createUser("admin@test.com", "Password@123", adminRole);
        createUser("reviewer@test.com", "Password@123", userRole);
        String adminToken = loginAndGetToken("admin@test.com", "Password@123");
        String userToken = loginAndGetToken("reviewer@test.com", "Password@123");

        Movie movie = new Movie();
        movie.setTitle("Batman Begins");
        movie.setReleaseYear(2005);
        movie = movieRepository.save(movie);

        MvcResult createReview = mockMvc.perform(post("/api/v1/movies/{movieId}/reviews", movie.getId())
                .header("Authorization", "Bearer " + userToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"rating\":8,\"reviewText\":\"Very good movie with solid origin story and action\"}"))
            .andExpect(status().isCreated())
            .andReturn();

        Long reviewId = objectMapper.readTree(createReview.getResponse().getContentAsString()).get("id").asLong();

        mockMvc.perform(patch("/api/v1/admin/reviews/{reviewId}/hide", reviewId)
                .header("Authorization", "Bearer " + adminToken))
            .andExpect(status().isOk());

        mockMvc.perform(patch("/api/v1/admin/reviews/{reviewId}/unhide", reviewId)
                .header("Authorization", "Bearer " + adminToken))
            .andExpect(status().isOk());

        mockMvc.perform(delete("/api/v1/admin/reviews/{reviewId}", reviewId)
                .header("Authorization", "Bearer " + adminToken))
            .andExpect(status().isNoContent());
    }

    @Test
    void routeSecurityShouldEnforcePublicAndProtectedEndpoints() throws Exception {
        createUser("user@test.com", "Password@123", userRole);
        String userToken = loginAndGetToken("user@test.com", "Password@123");

        Movie movie = new Movie();
        movie.setTitle("Public Movie");
        movie.setReleaseYear(2020);
        movie = movieRepository.save(movie);

        mockMvc.perform(get("/api/v1/health")).andExpect(status().isOk());
        mockMvc.perform(get("/api/v1/genres")).andExpect(status().isOk());
        mockMvc.perform(get("/api/v1/movies")).andExpect(status().isOk());
        mockMvc.perform(get("/api/v1/movies/{movieId}/reviews", movie.getId())).andExpect(status().isOk());
        mockMvc.perform(get("/api/v1/movies/{movieId}/reviews/stats", movie.getId())).andExpect(status().isOk());

        mockMvc.perform(post("/api/v1/movies/{movieId}/reviews", movie.getId())
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"rating\":8,\"reviewText\":\"This text is definitely longer than twenty chars\"}"))
            .andExpect(status().isUnauthorized());

        mockMvc.perform(post("/api/v1/admin/genres")
                .header("Authorization", "Bearer " + userToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"name\":\"Thriller\"}"))
            .andExpect(status().isForbidden());
    }

    @Test
    void ownershipCheckShouldPreventUserFromUpdatingAnotherUsersReview() throws Exception {
        createUser("user1@test.com", "Password@123", userRole);
        createUser("user2@test.com", "Password@123", userRole);
        String user1Token = loginAndGetToken("user1@test.com", "Password@123");
        String user2Token = loginAndGetToken("user2@test.com", "Password@123");

        Movie movie = new Movie();
        movie.setTitle("Ownership Movie");
        movie.setReleaseYear(2021);
        movie = movieRepository.save(movie);

        mockMvc.perform(post("/api/v1/movies/{movieId}/reviews", movie.getId())
                .header("Authorization", "Bearer " + user1Token)
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"rating\":9,\"reviewText\":\"First user review with enough content length\"}"))
            .andExpect(status().isCreated());

        mockMvc.perform(put("/api/v1/movies/{movieId}/reviews/me", movie.getId())
                .header("Authorization", "Bearer " + user2Token)
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"rating\":7,\"reviewText\":\"Second user should not update others review\"}"))
            .andExpect(status().isNotFound());
    }

    private void createUser(String email, String rawPassword, Role role) {
        User user = new User();
        user.setName(email.split("@")[0]);
        user.setEmail(email);
        user.setPasswordHash(passwordEncoder.encode(rawPassword));
        user.setEnabled(true);
        user.setRoles(Set.of(role));
        userRepository.save(user);
    }

    private String loginAndGetToken(String email, String password) throws Exception {
        String response = mockMvc.perform(post("/api/v1/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"email\":\"" + email + "\",\"password\":\"" + password + "\"}"))
            .andExpect(status().isOk())
            .andReturn()
            .getResponse()
            .getContentAsString();

        JsonNode jsonNode = objectMapper.readTree(response);
        return jsonNode.get("accessToken").asText();
    }
}
