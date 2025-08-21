"use client";

import { useRef } from "react";

interface ToiletProps {
  onClick: () => void;
}

export default function Toilet({ onClick }: ToiletProps) {
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const handleClick = () => {
    // 오디오 재생
    if (audioRef.current) {
      audioRef.current.currentTime = 0; // 재생 위치를 처음으로 리셋
      audioRef.current.play().catch((error) => {
        console.log("오디오 재생 실패:", error);
      });
    }

    // 기존 onClick 함수 호출
    onClick();
  };

  return (
    <>
      {/* 오디오 요소 (숨김) */}
      <audio
        ref={audioRef}
        src="/ToiletFlush_AP1.1173.wav"
        preload="auto"
        style={{ display: "none" }}
      />

      <div
        className="fixed top-[50%] left-[50%] translate-x-[-50%] translate-y-[-50%] flex flex-col items-center justify-center gap-2 w-[160px] h-auto drop-shadow-[0_0_10px_rgba(0,0,0,0.5)] z-10 cursor-pointer hover:scale-105 transition-transform"
        onClick={handleClick}
      >
        <img
          src="/toilet.png"
          alt="toilet"
          className="w-full h-full pointer-events-none"
        />
        <p className="text-[#000] text-[1rem] bg-[#fff] px-[6px] py-[4px] rounded-[5px] leading-[1] pointer-events-none">
          물 내리기
        </p>
      </div>
    </>
  );
}
