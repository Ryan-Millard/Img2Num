#ifndef BILATERAL_FILTER_CPU_H
#define BILATERAL_FILTER_CPU_H

#include <cstddef>
#include <cstdint>

void bilateral_filter_cpu(
    uint8_t* image, size_t width, size_t height, double sigma_spatial, double sigma_range,
    uint8_t color_space
);

#endif // BILATERAL_FILTER_CPU_H
