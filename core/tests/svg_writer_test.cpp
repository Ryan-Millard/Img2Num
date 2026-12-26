#include "internal/contours.h"

#include <catch2/catch_test_macros.hpp>
#include <string>

std::string contoursResultToSVG(const ColoredContours& result, int width, int height);

TEST_CASE("SVG export omits redundant trailing zeros in path coordinates", "[core]") {
    ColoredContours result;
    result.curves.push_back(
        {{{571.0f, 9.0f}, {571.239f, 9.2f}, {571.47f, 9.4f}},
         {{571.47f, 9.4f}, {572.92f, 9.62f}, {571.0f, 9.0f}}}
    );
    result.colors.push_back({48, 57, 70, 255});

    CHECK(
        contoursResultToSVG(result, 576, 24) ==
        "<svg xmlns=\"http://www.w3.org/2000/svg\" fill-rule=\"evenodd\" width=\"576\" "
        "height=\"24\">\n"
        "  <path d=\"M 571 9 Q 571.24 9.2 571.47 9.4 Q 572.92 9.62 571 9 Z\" fill=\"#303946\" />\n"
        "</svg>\n"
    );
}
