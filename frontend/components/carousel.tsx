"use client";
import { Carousel } from "antd";
import Image from "next/image";
import React from "react";

const bannerImages = [
  {
    url: "/assets/banner/banner-1.jpg",
    alt: "Banner bệnh viện Tai Mũi Họng TW - 1",
  },
  {
    url: "/assets/banner/banner-2.jpg",
    alt: "Banner bệnh viện Tai Mũi Họng TW - 2",
  },
];

const textInBanner = {
  title: "phòng khám chuyên khoa tai mũi họng",
  description: "Phát triển chuyên sâu - Đầu ngành Tai Mũi Họng",
};

const CarouselApp: React.FC = () => (
  <div className="relative w-full overflow-hidden">
    <Carousel arrows autoplay={{ dotDuration: true }} autoplaySpeed={5000}>
      {bannerImages.map((banner, index) => (
        <div key={banner.url} className="m-0 w-full text-center">
          <Image
            src={banner.url}
            alt={banner.alt}
            width={1920}
            height={600}
            className="w-full h-auto object-cover"
            priority={index === 0}
          />
        </div>
      ))}
    </Carousel>

    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-white space-y-5 text-center pointer-events-none z-10 drop-shadow-md">
      <h1 className="text-4xl font-bold">{textInBanner.title.toUpperCase()}</h1>
      <p className="font-semibold text-lg">{textInBanner.description}</p>
    </div>
  </div>
);

export default CarouselApp;
