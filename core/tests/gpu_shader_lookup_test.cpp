#include "img2num/Error.h"
#include "internal/gpu.h"

#include <catch2/catch_test_macros.hpp>
#include <catch2/matchers/catch_matchers_string.hpp>
#include <stdexcept>
#include <string>
#include <string_view>
#include <type_traits>

// These tests only look shaders up, so they run without a GPU and never initialize one.

namespace {
// A shader ID that must never exist in the embedded shader table.
const std::string UNKNOWN_ID {"issue299_missing_shader_full_id"};

/**
 * @brief Run an operation that must fail the shader lookup, and check its diagnostic.
 * @tparam Func Callable type of the operation under test.
 * @param operation Operation expected to throw std::invalid_argument.
 * @param id Complete shader ID expected in the quoted diagnostic.
 * @return The exception's diagnostic message.
 *
 * Fails the current test case if no std::invalid_argument is thrown, or if its diagnostic
 * omits the function name, the quoted shader ID, or the lookup failure reason.
 */
template <typename Func>
std::string require_unknown_shader_error(Func&& operation, std::string_view id) {
    using Catch::Matchers::ContainsSubstring;

    try {
        operation();
    } catch (const std::invalid_argument& error) {
        const std::string message = error.what();
        CHECK_THAT(message, ContainsSubstring("GPU::readWGSLFile"));
        CHECK_THAT(message, ContainsSubstring("unknown shader id '" + std::string(id) + "'"));
        CHECK_THAT(message, ContainsSubstring("not found in embedded shaders"));
        return message;
    }
    FAIL("Expected std::invalid_argument for shader ID '" << id << "'");
    return {};
}
} // namespace

TEST_CASE("readWGSLFile returns the embedded source for every shader ID", "[core][gpu]") {
    auto& gpu = GPU::getClassInstance();
    STATIC_REQUIRE(std::is_same_v<decltype(gpu.readWGSLFile("")), std::string>);

    REQUIRE_FALSE(embedded_shaders::shaders.empty());
    for (const auto& entry : embedded_shaders::shaders) {
        CAPTURE(entry.id);
        const bool source_matches {gpu.readWGSLFile(entry.id) == entry.source};
        CHECK(source_matches);
    }
}

TEST_CASE("readWGSLFile rejects an unknown shader ID", "[core][gpu]") {
    auto& gpu = GPU::getClassInstance();
    for (const auto& entry : embedded_shaders::shaders) {
        REQUIRE(entry.id != UNKNOWN_ID);
    }

    require_unknown_shader_error([&] { gpu.readWGSLFile(UNKNOWN_ID); }, UNKNOWN_ID);
    require_unknown_shader_error([&] { gpu.readWGSLFile(""); }, "");
}

TEST_CASE("readWGSLFile reads no further than the end of a string_view ID", "[core][gpu]") {
    auto& gpu = GPU::getClassInstance();

    // Each view ends before its backing string's suffix and terminator.
    const auto& valid_entry = embedded_shaders::shaders.front();
    const std::string valid_backing = std::string(valid_entry.id) + "_excluded_suffix";
    const std::string_view valid_id(valid_backing.data(), valid_entry.id.size());
    const bool source_matches {gpu.readWGSLFile(valid_id) == valid_entry.source};
    CHECK(source_matches);

    const std::string unknown_backing = UNKNOWN_ID + "_excluded_suffix";
    const std::string_view unknown_id(unknown_backing.data(), UNKNOWN_ID.size());
    const std::string message =
        require_unknown_shader_error([&] { gpu.readWGSLFile(unknown_id); }, unknown_id);
    CHECK(message.find("_excluded_suffix") == std::string::npos);
}

TEST_CASE(
    "createPipeline rejects an unknown shader ID without initializing the GPU", "[core][gpu]"
) {
    auto& gpu = GPU::getClassInstance();

    // Another test case in the same process may already have initialized the GPU, so compare
    // with the state found here instead of assuming an uninitialized GPU.
    const bool was_initialized {gpu.is_initialized()};
    const bool had_instance {gpu.get_instance() != nullptr};

    require_unknown_shader_error(
        [&] { gpu.createPipeline(UNKNOWN_ID, "issue299 pipeline lookup"); }, UNKNOWN_ID
    );

    CHECK(gpu.is_initialized() == was_initialized);
    CHECK((gpu.get_instance() != nullptr) == had_instance);
}

TEST_CASE(
    "The error boundary reports a failed shader lookup as an invalid argument", "[core][gpu]"
) {
    auto& gpu = GPU::getClassInstance();
    const std::string diagnostic = require_unknown_shader_error(
        [&] { gpu.createPipeline(UNKNOWN_ID, "issue299 pipeline lookup"); }, UNKNOWN_ID
    );

    // The failure must replace a stale error and keep its category and complete diagnostic.
    img2num::set_error(img2num::Error::RUNTIME, "stale error");
    img2num::clear_last_error_and_catch([&] {
        gpu.createPipeline(UNKNOWN_ID, "issue299 error boundary");
    });
    CHECK(img2num::get_last_error() == img2num::Error::INVALID_ARGUMENT);
    CHECK(img2num::get_last_error_message() == diagnostic);

    // A successful lookup must leave the error boundary clear.
    const auto& valid_entry = embedded_shaders::shaders.front();
    img2num::clear_last_error_and_catch([&] { gpu.readWGSLFile(valid_entry.id); });
    CHECK(img2num::get_last_error() == img2num::Error::OK);
    CHECK(img2num::get_last_error_message().empty());
}
