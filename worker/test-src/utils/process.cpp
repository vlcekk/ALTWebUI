#include "testing.hpp"
#include "utils/process.hpp"

TEST_CASE("process")
{
    REQUIRE(utils::execAndWait("/bin/bash", {"-c", "echo -n 123"}, std::nullopt) == "123");
    REQUIRE(utils::execAndWait("/bin/bash", {"-c", "cat"}, "123") == "123");
    REQUIRE_THROWS_MATCHES(utils::execAndWait("/bin/bash", {"-c", "exit 42"}, std::nullopt), std::runtime_error, Catch::Matchers::Message("/bin/bash returned non-zero exit code 42"));
}
