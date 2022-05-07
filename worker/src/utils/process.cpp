#include <boost/algorithm/string/join.hpp>
#include <boost/process.hpp>
#include <boost/process/extend.hpp>
#include "utils/log.hpp"
#include "utils/process.hpp"

namespace {
std::string toString(boost::process::ipstream& ips)
{
    std::istreambuf_iterator<char> begin(ips), end;
    return {begin, end};
}
}

namespace utils {

std::string execAndWait(const std::string& absolutePath, std::initializer_list<std::string> args, std::optional<std::string_view> std_in)
{
    namespace bp = boost::process;
    bp::pipe stdinPipe;
    bp::ipstream stdoutStream;
    bp::ipstream stderrStream;

    spdlog::trace("exec: {} {}", absolutePath, boost::algorithm::join(args, " "));
    bp::child c(
        absolutePath,
        boost::process::args = args,
        bp::std_in<stdinPipe, bp::std_out> stdoutStream,
        bp::std_err > stderrStream);

    if (std_in) {
        stdinPipe.write(std_in->data(), std_in->size());
    }
    stdinPipe.close();

    c.wait();
    spdlog::trace(" - {} exited", absolutePath);

    if (c.exit_code()) {
        spdlog::critical(" - {}: ended with a non-zero exit code {}", absolutePath, c.exit_code());
        spdlog::critical(" - {}:  stdout: {}", absolutePath, toString(stdoutStream));
        spdlog::critical(" - {}:  stderr: {}", absolutePath, toString(stderrStream));

        throw std::runtime_error(absolutePath + " returned non-zero exit code " + std::to_string(c.exit_code()));
    }

    return toString(stdoutStream);
}
}
