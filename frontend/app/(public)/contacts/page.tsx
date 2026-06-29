"use client";

import React from "react";
import { MapPin, Phone, Mail, Clock, Send } from "lucide-react";
import { textInfo } from "@/constants/text-info";

export default function ContactPage() {
  return (
    <div className="min-h-screen bg-slate-50 pb-20">
      {/* Cố định Header Banner siêu mượt */}
      <div className="relative bg-white border-b border-slate-200 overflow-hidden pt-20 pb-36">
        {/*  Background  */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#f1f5f9_1px,transparent_1px),linear-gradient(to_bottom,#f1f5f9_1px,transparent_1px)] bg-[size:3rem_3rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] opacity-70"></div>

        <div className="container lg:max-w-6xl mx-auto px-4 relative z-10 text-center flex flex-col items-center">
          <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight mb-4 text-slate-800">
            Liên hệ với{" "}
            <span className="text-transparent bg-clip-text bg-linear-to-r from-blue-600 to-sky-500">
              chúng tôi
            </span>
          </h1>
          <p className="text-slate-500 text-lg max-w-2xl mx-auto font-medium">
            Luôn luôn sẵn sàng lắng nghe và hỗ trợ bệnh nhân mọi lúc mọi nơi.
          </p>
        </div>
      </div>

      {/* Main Content (Trồi lên trên Banner) */}
      <div className="container lg:max-w-6xl mx-auto px-4 -mt-20 relative z-20">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Cột trái: Thông tin liên hệ */}
          <div className="lg:w-1/3 flex flex-col gap-5">
            {/* Card 1: Địa chỉ */}
            <div className="bg-white rounded-2xl shadow-lg shadow-slate-200/50 p-6 flex items-start gap-4 border border-slate-100 hover:border-sky-200 transition-colors">
              <div className="min-w-12 w-12 h-12 rounded-xl bg-sky-100 text-sky-600 flex items-center justify-center shrink-0">
                <MapPin size={24} />
              </div>
              <div>
                <h3 className="font-bold text-slate-800 text-lg mb-1">
                  Địa chỉ
                </h3>
                <p className="text-slate-600 leading-relaxed text-sm">
                  Trâu Quỳ, Gia Lâm, Hà Nội
                </p>
              </div>
            </div>

            {/* Card 2: Điện thoại */}
            <div className="bg-white rounded-2xl shadow-lg shadow-slate-200/50 p-6 flex items-start gap-4 border border-slate-100 hover:border-sky-200 transition-colors">
              <div className="min-w-12 w-12 h-12 rounded-xl bg-green-100 text-green-600 flex items-center justify-center shrink-0">
                <Phone size={24} />
              </div>
              <div>
                <h3 className="font-bold text-slate-800 text-lg mb-1">
                  Điện thoại
                </h3>
                <p className="text-slate-600 font-medium">1900 561 500</p>
                <p className="text-slate-400 text-xs mt-0.5">
                  Hotline hỗ trợ 24/7
                </p>
              </div>
            </div>

            {/* Card 3: Email */}
            <div className="bg-white rounded-2xl shadow-lg shadow-slate-200/50 p-6 flex items-start gap-4 border border-slate-100 hover:border-sky-200 transition-colors">
              <div className="min-w-12 w-12 h-12 rounded-xl bg-amber-100 text-amber-600 flex items-center justify-center shrink-0">
                <Mail size={24} />
              </div>
              <div>
                <h3 className="font-bold text-slate-800 text-lg mb-1">Email</h3>
                <p className="text-slate-600 text-sm">{textInfo.email}</p>
              </div>
            </div>

            {/* Card 4: Giờ làm việc */}
            <div className="bg-white rounded-2xl shadow-lg shadow-slate-200/50 p-6 flex items-start gap-4 border border-slate-100 hover:border-sky-200 transition-colors">
              <div className="min-w-12 w-12 h-12 rounded-xl bg-purple-100 text-purple-600 flex items-center justify-center shrink-0">
                <Clock size={24} />
              </div>
              <div>
                <h3 className="font-bold text-slate-800 text-lg mb-1">
                  Giờ làm việc
                </h3>
                <p className="text-slate-600 text-sm">
                  <span className="font-semibold">Tối:</span> {textInfo.workingHours.evening}
                  <span className="text-slate-500 text-xs ml-2">({textInfo.weekdays.workday})</span>
                </p>
                <p className="text-slate-600 text-sm mt-1">
                  <span className="font-semibold">Sáng:</span> {textInfo.workingHours.morning}
                  <span className="text-slate-500 text-xs ml-2">({textInfo.weekdays.dayoff})</span>
                </p>
                <p className="text-slate-600 text-sm mt-1">
                  <span className="font-semibold">Chiều:</span> {textInfo.workingHours.afternoon}
                  <span className="text-slate-500 text-xs ml-2">({textInfo.weekdays.dayoff})</span>
                </p>
              </div>
            </div>
          </div>

          {/* Cột phải: Form gửi tin nhắn */}
          <div className="lg:w-2/3 bg-white auto-rows-min rounded-2xl shadow-xl shadow-slate-200/50 p-8 md:p-10 border border-slate-100 relative">
            <h2 className="text-2xl font-bold text-slate-800 mb-2">
              Gửi lời nhắn cho chúng tôi
            </h2>
            <p className="text-slate-500 mb-8 text-sm">
              Chúng tôi sẽ phản hồi bạn trong thời gian sớm nhất qua Email hoặc
              Số điện thoại.
            </p>

            <form className="space-y-6" onSubmit={(e) => e.preventDefault()}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-700">
                    Họ và tên
                  </label>
                  <input
                    type="text"
                    placeholder="Nhập họ và tên của bạn"
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-transparent transition-all"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-700">
                    Số điện thoại
                  </label>
                  <input
                    type="tel"
                    placeholder="Nhập số điện thoại"
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-transparent transition-all"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700">
                  Địa chỉ Email
                </label>
                <input
                  type="email"
                  placeholder="name@example.com"
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-transparent transition-all"
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700">
                  Nội dung tin nhắn
                </label>
                <textarea
                  rows={5}
                  placeholder="Bạn cần hỗ trợ vấn đề gì?"
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-transparent transition-all resize-none"
                ></textarea>
              </div>

              <button
                type="button"
                className="w-full md:w-auto px-8 py-3.5 bg-sky-600 hover:bg-sky-700 text-white font-bold rounded-xl shadow-lg shadow-sky-600/30 transition-all flex items-center justify-center gap-2 active:scale-[0.98]"
              >
                <Send size={18} />
                Gửi tin nhắn ngay
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* Bản đồ Google Maps nhúng */}
      <div className="container lg:max-w-6xl mx-auto px-4 mt-12">
        <div className="w-full h-[600px] rounded-2xl overflow-hidden shadow-lg shadow-slate-200/50 border border-slate-100">
          <iframe
            src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d658.4372835157343!2d105.931699912778!3d21.005310648719362!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3135a8d01169441f%3A0x588113cbf27a61f0!2zS2hvYSBDw7RuZyBuZ2jhu4cgdGjDtG5nIHRpbg!5e0!3m2!1svi!2s!4v1774113966569!5m2!1svi!2s"
            width="100%"
            height="100%"
            style={{ border: 0 }}
            allowFullScreen={false}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          ></iframe>
        </div>
      </div>
    </div>
  );
}
