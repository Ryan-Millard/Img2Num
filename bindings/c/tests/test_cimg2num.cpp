#include <catch2/catch_test_macros.hpp>
#include <cimg2num.h>
#include <cimg2num/img2num_error_t.h>
#include <cstdlib>
#include <cstring>
#include <img2num/Error.h>
#include <stdexcept>
#include <string>

TEST_CASE("C ABI labels_to_svg returns valid SVG") {
    const uint8_t data[] = {255, 0, 0, 255, 0, 0, 255, 255, 255, 0, 0, 255, 0, 0, 255, 255};

    const int32_t labels[] = {0, 1, 0, 1};

    char* result = img2num_labels_to_svg(data, labels, 2, 2, 1, 0);

    REQUIRE(result != nullptr);

    const std::size_t length = std::strlen(result);
    REQUIRE(length > 0);

    const std::string svg(result, length);

    REQUIRE(svg.find("<svg") != std::string::npos);
    REQUIRE(svg.find("width=\"2\"") != std::string::npos);
    REQUIRE(svg.find("height=\"2\"") != std::string::npos);
    REQUIRE(svg.find("</svg>") != std::string::npos);

    std::size_t path_count = 0;
    std::size_t position = 0;

    while ((position = svg.find("<path", position)) != std::string::npos) {
        ++path_count;
        position += 5;
    }

    REQUIRE(path_count >= 2);

    std::free(result);
}

// Changing any of these defaults is a breaking change, so they are pinned exactly.
// They mirror img2num::ImageToSvgConfig in core/include/img2num.h. The doubles are
// copied (never computed), so exact equality is intended.
TEST_CASE("C ABI ImageToSvgConfig default matches library defaults") {
    const img2num_ImageToSvgConfig config = img2num_ImageToSvgConfig_default();

    REQUIRE(config.bilateral_filter.sigma_spatial == 3.0);
    REQUIRE(config.bilateral_filter.sigma_range == 50.0);

    REQUIRE(config.kmeans.k == 16);
    REQUIRE(config.kmeans.max_iter == 100);

    REQUIRE(config.min_cluster_area == 100);
    REQUIRE(config.min_thickness == 0);

    // 0 = CIE LAB
    REQUIRE(config.color_space == 0);
}

// Every C wrapper runs its core call through img2num::clear_last_error_and_catch, so an
// exception caught there is what the C error getters have to report.
TEST_CASE("C ABI error getters report the error caught at the C++ boundary") {
    const std::string diagnostic {"example invalid-argument diagnostic"};

    img2num::clear_last_error_and_catch([&] { throw std::invalid_argument(diagnostic); });

    REQUIRE(img2num_get_last_error() == IMG2NUM_ERROR_INVALID_ARGUMENT);
    REQUIRE(img2num_get_last_error_message() == diagnostic);

    img2num_clear_last_error();

    REQUIRE(img2num_get_last_error() == IMG2NUM_OK);
    REQUIRE(std::string(img2num_get_last_error_message()).empty());
}
