#pragma once
#include <optional>
#include <string>


namespace utils {
std::string execAndWait(const std::string& absolutePath, std::initializer_list<std::string> args, std::optional<std::string_view> std_in);
}
