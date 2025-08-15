"use client";

interface ToiletProps {
  onClick: () => void;
}

export default function Toilet({ onClick }: ToiletProps) {
  return (
    <div
      className="fixed top-[50%] left-[50%] translate-x-[-50%] translate-y-[-50%] flex flex-col items-center justify-center gap-2 w-[160px] h-auto drop-shadow-[0_0_10px_rgba(0,0,0,0.5)] z-10 cursor-pointer hover:scale-105 transition-transform"
      onClick={onClick}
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
  );
}
