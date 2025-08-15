"use client";

import { useState } from "react";

interface PoopInputProps {
  onSubmit: (words: string[]) => void;
}

export default function PoopInput({ onSubmit }: PoopInputProps) {
  const [poop, setPoop] = useState("");

  const handleSubmit = () => {
    if (!poop.trim()) return;

    // 텍스트를 단어로 쪼개기 (공백, 특수문자 기준)
    const splitWords = poop
      .trim()
      .split(/[\s,\.!?;:]+/)
      .filter((word) => word.length > 0);

    console.log("분리된 단어들:", splitWords); // 디버깅용

    // 부모 컴포넌트로 단어 전달
    onSubmit(splitWords);

    // 입력 필드 초기화
    setPoop("");
  };

  return (
    <div className="flex flex-col items-start justify-start gap-4 pt-[0.5rem] w-full max-w-full">
      <div className="flex flex-col items-start justify-start gap-2 bg-[#EEC7FF] p-4 rounded-lg w-full max-w-full">
        <p className="p-[4px] m-[0px] text-[#000] leading-[1] text-[1.5rem] break-words w-full">
          당신의 하루는?
        </p>
      </div>
      <div className="flex flex-col items-start justify-start w-full max-w-full">
        <textarea
          value={poop}
          onChange={(e) => setPoop(e.target.value)}
          className="w-full max-w-full p-[4px] border-none outline-none bg-white text-black text-[1.5rem] resize-none min-h-[40px] break-words box-border"
          placeholder="하루를 설명해주세요..."
          style={{ width: "100%", maxWidth: "100%", boxSizing: "border-box" }}
        />
      </div>

      <button
        onClick={handleSubmit}
        className="w-full max-w-full bg-[#000] text-[#fff] p-[4px] rounded-none outline-none border-none text-[1.5rem] cursor-pointer hover:bg-gray-800 transition-colors box-border"
        style={{ width: "100%", maxWidth: "100%", boxSizing: "border-box" }}
      >
        소화하기
      </button>
    </div>
  );
}
