// src/App.tsx
import { useEffect, useState, useRef } from "react";
import { auth, signInAnonymously } from "./lib/firebase";
import PoopInput from "./PoopInput";
import Toilet from "./toilet";
import FallingWords from "./FallingWords";

function App() {
  const [uid, setUid] = useState<string | null>(null);
  const [fallingWords, setFallingWords] = useState<string[]>([]);
  const [isFalling, setIsFalling] = useState(false);
  const [backgroundTheme, setBackgroundTheme] = useState<
    "normal" | "warning" | "danger"
  >("normal");
  const fallingWordsRef = useRef<{
    flushWords: () => void;
    getWordsHeight: () => number;
  } | null>(null);

  useEffect(() => {
    signInAnonymously(auth)
      .then(() => {
        const user = auth.currentUser;
        if (user) {
          setUid(user.uid);
          console.log("✅ 익명 로그인 완료:", user.uid);
        }
      })
      .catch((error) => {
        console.error("❌ 로그인 실패:", error);
      });
  }, []);

  const handleWordsSubmit = (words: string[]) => {
    setFallingWords(words);
    setIsFalling(true);

    // 3초 후 애니메이션 중지 (하지만 단어들은 계속 모니터링)
    setTimeout(() => {
      setIsFalling(false);
    }, 3000);
  };

  const handleToiletClick = () => {
    if (fallingWordsRef.current) {
      fallingWordsRef.current.flushWords();
    }
  };

  // 단어 높이에 따른 배경 테마 변경
  const updateBackgroundTheme = () => {
    if (fallingWordsRef.current) {
      const wordsHeight = fallingWordsRef.current.getWordsHeight();
      const screenHeight = window.innerHeight;
      const threshold = screenHeight * 0.5; // 화면 높이의 50%

      console.log("🔍 배경 테마 업데이트:", {
        wordsHeight,
        screenHeight,
        threshold,
        threshold1_5: threshold * 1.5,
        currentTheme: backgroundTheme,
      });

      // wordsHeight가 클수록 많이 쌓인 상태
      if (wordsHeight > threshold * 1.5) {
        console.log("🚨 위험 상태로 변경 (75% 이상 쌓임)");
        setBackgroundTheme("danger"); // 위험 - 빨간색 계열
      } else if (wordsHeight > threshold) {
        console.log("⚠️ 경고 상태로 변경 (50% 이상 쌓임)");
        setBackgroundTheme("warning"); // 경고 - 주황색 계열
      } else {
        console.log("✅ 정상 상태로 변경 (50% 미만)");
        setBackgroundTheme("normal"); // 정상 - 원래 그라데이션
      }
    } else {
      console.log("❌ fallingWordsRef.current가 null입니다");
    }
  };

  // 주기적으로 배경 테마 업데이트
  useEffect(() => {
    console.log("🔄 배경 테마 업데이트 인터벌 시작");
    const interval = setInterval(() => {
      console.log("⏰ 인터벌 실행");
      updateBackgroundTheme();
    }, 500); // 0.5초마다 체크 (더 자주)
    return () => {
      console.log("🔄 배경 테마 업데이트 인터벌 정리");
      clearInterval(interval);
    };
  }, []);

  // 배경 테마에 따른 그라데이션 클래스
  const getBackgroundClass = () => {
    switch (backgroundTheme) {
      case "warning":
        return "bg-[linear-gradient(180deg,_#FF8C42_57.21%,_#FF6B35_100%)]"; // 주황색 계열
      case "danger":
        return "bg-[linear-gradient(180deg,_#FF4757_57.21%,_#FF3838_100%)]"; // 빨간색 계열
      default:
        return "bg-[linear-gradient(180deg,_#C79F77_57.21%,_#58D0FF_100%)]"; // 원래 그라데이션
    }
  };

  return (
    <main
      className={`${getBackgroundClass()} h-screen w-screen flex justify-center items-center relative transition-all duration-1000`}
    >
      {/* 배경 그라데이션은 전체 화면을 덮음 */}
      <div
        className={`absolute inset-0 transition-all duration-1000 ${getBackgroundClass().replace(
          "bg-",
          ""
        )}`}
      />

      {/* 메인 컨텐츠는 중앙에 제한 */}
      <div className="relative z-10 flex flex-col items-center justify-start h-full w-full max-w-[800px] px-[0.5rem] py-[0.5rem] overflow-hidden">
        <PoopInput onSubmit={handleWordsSubmit} />
      </div>

      {/* Toilet과 FallingWords는 전체 화면에 배치 */}
      <Toilet onClick={handleToiletClick} />
      <FallingWords
        ref={fallingWordsRef}
        words={fallingWords}
        isActive={isFalling}
      />
    </main>
  );
}

export default App;
