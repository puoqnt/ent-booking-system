import React from "react";
import { Carousel } from "antd";

const imgUrl = [
  { url: "/assets/banner/banner-1.jpg" },
  { url: "/assets/banner/banner-2.jpg" },
];

const textInBanner = {
  title: "BỆNH VIỆN TAI MŨI HỌNG TW",
  description: "Phát triển chuyên sâu - Đầu ngành Tai Mũi Họng",
};

const CarouselApp: React.FC = () => (
  <Carousel autoplay={{ dotDuration: true }} autoplaySpeed={5000}>
    {imgUrl.map((i) => (
      <div key={i.url} className="relative m-0 w-full text-center">
        <img className="w-full h-auto object-cover" src={i.url} alt="Banner" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-white space-y-5">
          <h1 className="text-4xl font-bold">{textInBanner.title}</h1>
          <p className="font-semibold text-lg">{textInBanner.description}</p>
        </div>
      </div>
    ))}
  </Carousel>
);

export default CarouselApp;
