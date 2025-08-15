import {
  useEffect,
  useRef,
  useState,
  forwardRef,
  useImperativeHandle,
} from "react";
import Matter from "matter-js";

interface Word {
  id: string;
  text: string;
  body: Matter.Body;
  element: HTMLDivElement;
}

interface FallingWordsProps {
  words: string[];
  isActive: boolean;
}

export interface FallingWordsRef {
  flushWords: () => void;
}

const FallingWords = forwardRef<FallingWordsRef, FallingWordsProps>(
  ({ words, isActive }, ref) => {
    const containerRef = useRef<HTMLDivElement>(null);
    const engineRef = useRef<Matter.Engine | null>(null);
    const worldRef = useRef<Matter.World | null>(null);
    const [wordElements, setWordElements] = useState<Word[]>([]);
    const lastWordsRef = useRef<string[]>([]);
    const animationRef = useRef<number | null>(null);

    // 부모 컴포넌트에서 호출할 수 있는 함수들
    useImperativeHandle(
      ref,
      () => ({
        flushWords: () => {
          // 모든 단어들을 변기 방향으로 쓸려가게 하는 애니메이션
          wordElements.forEach((word, index) => {
            setTimeout(() => {
              if (word.body && word.element) {
                // 변기 위치로 이동 (화면 중앙 하단)
                const toiletX = window.innerWidth / 2;
                const toiletY = window.innerHeight + 100;

                // 물리 바디를 변기 방향으로 이동
                Matter.Body.setPosition(word.body, { x: toiletX, y: toiletY });

                // DOM 요소도 함께 이동
                word.element.style.transition = "all 0.5s ease-in-out";
                word.element.style.left = `${toiletX - 50}px`;
                word.element.style.top = `${toiletY - 20}px`;
                word.element.style.transform = "rotate(0deg)";
                word.element.style.opacity = "0";

                // 애니메이션 완료 후 요소 제거
                setTimeout(() => {
                  if (word.element.parentNode) {
                    word.element.parentNode.removeChild(word.element);
                  }
                  if (worldRef.current) {
                    Matter.World.remove(worldRef.current, word.body);
                  }
                }, 500);
              }
            }, index * 100); // 각 단어마다 100ms씩 지연
          });

          // 모든 단어 제거 후 상태 초기화
          setTimeout(() => {
            setWordElements([]);
          }, wordElements.length * 100 + 500);
        },
        getWordsHeight: () => {
          // 쌓인 단어들의 최대 높이 계산
          console.log(
            `📊 getWordsHeight 호출: wordElements.length = ${wordElements.length}`
          );
          console.log(
            `📊 wordElements 배열:`,
            wordElements.map((w) => ({
              id: w.id,
              hasBody: !!w.body,
              y: w.body?.position.y,
            }))
          );

          if (wordElements.length === 0) {
            console.log("📊 getWordsHeight: 단어가 없습니다");
            return 0;
          }

          let maxHeight = 0;
          let validWords = 0;
          let minHeight = window.innerHeight;

          wordElements.forEach((word, index) => {
            if (word.body) {
              const pos = word.body.position;
              // 단어의 하단 위치 (y + 20이 아니라 y 자체가 이미 하단)
              const wordBottom = pos.y;
              if (wordBottom > maxHeight) {
                maxHeight = wordBottom;
              }
              if (wordBottom < minHeight) {
                minHeight = wordBottom;
              }
              validWords++;
              console.log(
                `📊 단어 ${index}: y=${pos.y}, wordBottom=${wordBottom}, maxHeight=${maxHeight}, minHeight=${minHeight}`
              );
            } else {
              console.log(`📊 단어 ${index}: body가 null입니다`);
            }
          });

          // 화면 바닥으로부터의 높이 계산 수정
          // maxHeight가 클수록 단어가 아래에 있다는 의미
          // 화면 높이에서 maxHeight를 빼면 쌓인 높이가 나옴
          const stackedHeight = window.innerHeight - maxHeight;
          const result = Math.max(0, stackedHeight);

          console.log(
            `📊 getWordsHeight 결과: validWords=${validWords}, maxHeight=${maxHeight}, minHeight=${minHeight}, screenHeight=${window.innerHeight}, stackedHeight=${stackedHeight}, result=${result}`
          );

          // 쌓인 높이 반환 (0이면 바닥, 클수록 많이 쌓임)
          return result;
        },
      }),
      [wordElements, worldRef]
    );

    // Matter.js 초기화
    useEffect(() => {
      if (!containerRef.current) return;

      // 엔진 생성
      const engine = Matter.Engine.create();
      engineRef.current = engine;

      // 월드 생성
      const world = engine.world;
      worldRef.current = world;

      // 중력 설정 (더 강하게)
      world.gravity.y = 0.8;

      // 반응형 영역 계산 - 모바일에서는 화면 너비에 맞춤
      const centerX = window.innerWidth / 2;
      const maxWidth = Math.min(600, window.innerWidth - 40); // 최소 40px 여백 확보
      const leftBound = centerX - maxWidth / 2;
      const rightBound = centerX + maxWidth / 2;

      // 바닥 경계 생성 (화면 아래, 800px 영역만)
      const ground = Matter.Bodies.rectangle(
        centerX,
        window.innerHeight + 50,
        maxWidth,
        100,
        { isStatic: true, render: { fillStyle: "transparent" } }
      );
      Matter.World.add(world, ground);

      // 왼쪽 경계 (800px 영역의 왼쪽)
      const leftWall = Matter.Bodies.rectangle(
        leftBound - 50,
        window.innerHeight / 2,
        100,
        window.innerHeight,
        { isStatic: true, render: { fillStyle: "transparent" } }
      );
      Matter.World.add(world, leftWall);

      // 오른쪽 경계 (800px 영역의 오른쪽)
      const rightWall = Matter.Bodies.rectangle(
        rightBound + 50,
        window.innerHeight / 2,
        100,
        window.innerHeight,
        { isStatic: true, render: { fillStyle: "transparent" } }
      );
      Matter.World.add(world, rightWall);

      // 애니메이션 시작 (렌더러 없이) - 최신 API 사용
      Matter.Runner.run(Matter.Runner.create(), engine);

      return () => {
        if (engineRef.current) {
          Matter.Engine.clear(engineRef.current);
          // Runner도 정리
          if (engineRef.current.world) {
            Matter.World.clear(engineRef.current.world, false);
          }
        }
      };
    }, []);

    // 새로운 단어들 처리
    useEffect(() => {
      console.log(`🆕 새로운 단어들 처리: words.length = ${words.length}`);

      if (!worldRef.current || words.length === 0) return;

      // 새로운 단어들이 추가되었는지 확인
      if (JSON.stringify(words) !== JSON.stringify(lastWordsRef.current)) {
        console.log(
          `🆕 새로운 단어들 감지됨: 이전=${lastWordsRef.current.length}, 현재=${words.length}`
        );
        lastWordsRef.current = words;

        // 새로운 단어들을 물리 엔진에 추가
        const newWords: Word[] = [];

        words.forEach((wordText, index) => {
          // DOM 요소 생성
          const element = document.createElement("div");
          element.className =
            "absolute text-black text-2xl font-bold select-none drop-shadow-lg pointer-events-none";
          element.textContent = wordText;
          element.style.position = "absolute";
          element.style.zIndex = "1000";
          element.style.color = "black";
          element.style.fontSize = "2.5rem";
          element.style.fontWeight = "bold";
          element.style.textAlign = "center";

          // 반응형 영역 내에서 랜덤 위치 계산
          const centerX = window.innerWidth / 2;
          const maxWidth = Math.min(600, window.innerWidth - 40); // 최소 40px 여백 확보
          const wordWidth = 200; // 단어의 예상 너비
          const xOffset = (Math.random() - 0.5) * (maxWidth - wordWidth); // 여백을 고려한 랜덤 위치
          const x = centerX + xOffset;

          // 물리 바디 생성 (사각형)
          const body = Matter.Bodies.rectangle(
            x, // 중앙 기준 x 위치
            -100 - Math.random() * 200, // y 위치 (화면 위)
            100, // 너비
            40, // 높이
            {
              restitution: 0.3, // 탄성
              friction: 0.8, // 마찰
              frictionAir: 0.01, // 공기 저항
              density: 0.001, // 밀도 (가벼움)
              render: { fillStyle: "transparent" }, // 물리 바디는 투명하게
            }
          );

          // 회전 속도 추가
          Matter.Body.setAngularVelocity(body, (Math.random() - 0.5) * 0.2);

          // 월드에 바디 추가
          Matter.World.add(worldRef.current!, body);

          // DOM 요소를 body에 연결
          const word: Word = {
            id: `word-${Date.now()}-${index}`,
            text: wordText,
            body: body,
            element: element,
          };

          newWords.push(word);
        });

        // DOM 요소를 실제로 DOM에 추가
        newWords.forEach((word) => {
          if (containerRef.current) {
            containerRef.current.appendChild(word.element);
          }
        });

        setWordElements((prev) => {
          const updated = [...prev, ...newWords];
          console.log(
            `🔄 wordElements 업데이트: ${prev.length} → ${updated.length}`
          );
          return updated;
        });

        console.log(`✅ 새로운 단어들 추가 완료: ${newWords.length}개`);
      } else {
        console.log(`⏭️ 새로운 단어들이 없음: 이미 처리됨`);
      }
    }, [words]);

    // DOM 요소 위치 업데이트
    useEffect(() => {
      if (!engineRef.current) return;

      const updatePositions = () => {
        wordElements.forEach((word) => {
          if (word.body && word.element) {
            const pos = word.body.position;
            const angle = word.body.angle;

            word.element.style.left = `${pos.x - 50}px`; // 중앙 정렬
            word.element.style.top = `${pos.y - 20}px`; // 중앙 정렬
            word.element.style.transform = `rotate(${angle}rad)`;
          }
        });

        // 계속 애니메이션 실행
        animationRef.current = requestAnimationFrame(updatePositions);
      };

      // 애니메이션 시작
      updatePositions();

      return () => {
        if (animationRef.current) {
          cancelAnimationFrame(animationRef.current);
        }
      };
    }, [wordElements]);

    // isActive가 false가 되면 모든 단어 제거 (주석 처리 - 단어들이 계속 떨어지도록)
    // useEffect(() => {
    //   if (!isActive && worldRef.current) {
    //     // 모든 단어 바디 제거
    //     wordElements.forEach((word) => {
    //       Matter.World.remove(worldRef.current!, word.body);
    //       if (word.element.parentNode) {
    //         word.element.parentNode.removeChild(word.element);
    //       }
    //     });
    //       setWordElements([]);
    //     }
    //   }, [isActive, wordElements]);

    // 화면 크기 변경 시 경계 업데이트
    useEffect(() => {
      const handleResize = () => {
        if (worldRef.current) {
          // 기존 경계 제거
          const bodies = Matter.Composite.allBodies(worldRef.current);
          bodies.forEach((body) => {
            if (body.isStatic) {
              Matter.World.remove(worldRef.current!, body);
            }
          });

          // 새로운 경계 생성
          const centerX = window.innerWidth / 2;
          const maxWidth = Math.min(600, window.innerWidth - 40);
          const leftBound = centerX - maxWidth / 2;
          const rightBound = centerX + maxWidth / 2;

          // 바닥 경계
          const ground = Matter.Bodies.rectangle(
            centerX,
            window.innerHeight + 50,
            maxWidth,
            100,
            { isStatic: true, render: { fillStyle: "transparent" } }
          );
          Matter.World.add(worldRef.current, ground);

          // 왼쪽 경계
          const leftWall = Matter.Bodies.rectangle(
            leftBound - 50,
            window.innerHeight / 2,
            100,
            window.innerHeight,
            { isStatic: true, render: { fillStyle: "transparent" } }
          );
          Matter.World.add(worldRef.current, leftWall);

          // 오른쪽 경계
          const rightWall = Matter.Bodies.rectangle(
            rightBound + 50,
            window.innerHeight / 2,
            100,
            window.innerHeight,
            { isStatic: true, render: { fillStyle: "transparent" } }
          );
          Matter.World.add(worldRef.current, rightWall);
        }
      };

      window.addEventListener("resize", handleResize);
      return () => window.removeEventListener("resize", handleResize);
    }, []);

    // wordElements 상태 변화 추적
    useEffect(() => {
      console.log(`📈 wordElements 상태 변화: ${wordElements.length}개 단어`);
      wordElements.forEach((word, index) => {
        if (word.body) {
          console.log(
            `📊 단어 ${index}: id=${word.id}, y=${word.body.position.y}`
          );
        }
      });
    }, [wordElements]);

    // isActive가 false여도 단어들을 계속 모니터링하기 위해 항상 렌더링
    // if (!isActive) return null;

    return (
      <div
        ref={containerRef}
        className="fallingWords fixed inset-0 pointer-events-none z-10 w-full h-full pb-[30px]"
        style={{ width: "100vw", height: "100vh" }}
      />
    );
  }
);

export default FallingWords;
