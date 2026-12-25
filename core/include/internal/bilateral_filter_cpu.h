#ifndef BILATERAL_FILTER_CPU_H
#define BILATERAL_FILTER_CPU_H

#include <cstddef>
#include <cstdint>

/**
 * @brief Apply the bilateral filter on the CPU, modifying an RGBA image in place.
 *
 * @warning This function is exposed in the header solely for internal testing
 * and must not be called outside of Img2Num's testing suite and the CPU path
 * of the `bilateral_filter` function.
 *
 * @param image Pixel buffer containing width * height * 4 bytes.
 * @param width Image width in pixels.
 * @param height Image height in pixels.
 * @param sigma_spatial Spatial Gaussian standard deviation.
 * @param sigma_range Color distance Gaussian standard deviation.
 * @param color_space 0 for CIELAB or 1 for RGB.
 */
void bilateral_filter_cpu(
    uint8_t* image, size_t width, size_t height, double sigma_spatial, double sigma_range,
    uint8_t color_space
);

#endif // BILATERAL_FILTER_CPU_H
