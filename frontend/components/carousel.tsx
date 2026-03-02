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
  title: "BỆNH VIỆN TAI MŨI HỌNG TW",
  description: "Phát triển chuyên sâu - Đầu ngành Tai Mũi Họng",
};

const CarouselApp: React.FC = () => (
  <Carousel autoplay={{ dotDuration: true }} autoplaySpeed={5000}>
    {bannerImages.map((banner, index) => (
      <div key={banner.url} className="relative m-0 w-full text-center">
        <Image
          src={banner.url}
          alt={banner.alt}
          width={1920}
          height={600}
          className="w-full h-auto object-cover"
          priority={index === 0}
        />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-white space-y-5">
          <h1 className="text-4xl font-bold">{textInBanner.title}</h1>
          <p className="font-semibold text-lg">{textInBanner.description}</p>
        </div>
      </div>
    ))}
  </Carousel>
);

export default CarouselApp;
