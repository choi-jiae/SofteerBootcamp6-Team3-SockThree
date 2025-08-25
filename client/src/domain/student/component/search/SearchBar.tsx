import { useEffect, useState, useRef } from "react";
import SearchIcon from "@/assets/icons/default/search.svg?react";
import TriangleUpIcon from "@/assets/icons/default/triangle-up.svg?react";
import TriangleDownIcon from "@/assets/icons/default/triangle-down.svg?react";
import { getAutocomplete } from "@/domain/student/api/lectures";
import { useQuery } from "@tanstack/react-query";

interface SearchBarProps {
  value: string;
  onChange: (q: string) => void;
}

export const useDebouncedValue = (value: string, delayMs: number) => {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), delayMs);
    return () => clearTimeout(id);
  }, [value, delayMs]);
  return debounced;
};

const SearchBar = ({ value, onChange }: SearchBarProps) => {
  const [local, setLocal] = useState(value);
  const [showAutocomplete, setShowAutocomplete] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const debounced = useDebouncedValue(local, 300);
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setLocal(value);
  }, [value]);

  // 자동완성 API 호출
  const { data: autocompleteResults } = useQuery({
    queryKey: ["autocomplete", debounced],
    queryFn: () => getAutocomplete(debounced, 8),
    enabled: debounced.length >= 2, // 2글자 이상일 때만 호출
    staleTime: 5 * 60 * 1000, // 5분 캐시
  });

  // 자동완성 결과가 있을 때만 보여주기
  useEffect(() => {
    setShowAutocomplete(
      debounced.length >= 2 &&
        Boolean(autocompleteResults && autocompleteResults.length > 0)
    );
    setSelectedIndex(-1); // 새로운 결과가 나오면 선택 초기화
  }, [debounced, autocompleteResults]);

  // 외부 클릭 시 자동완성 숨기기
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setShowAutocomplete(false);
        setSelectedIndex(-1);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  // 키보드 네비게이션 처리
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!showAutocomplete || !autocompleteResults?.length) {
      if (e.key === "Enter") {
        e.preventDefault();
        onChange(local);
      }
      return;
    }

    switch (e.key) {
      case "ArrowDown":
        e.preventDefault();
        setSelectedIndex((prev) =>
          prev < autocompleteResults.length - 1 ? prev + 1 : 0
        );
        break;
      case "ArrowUp":
        e.preventDefault();
        setSelectedIndex((prev) =>
          prev > 0 ? prev - 1 : autocompleteResults.length - 1
        );
        break;
      case "Enter":
        e.preventDefault();
        if (selectedIndex >= 0 && autocompleteResults[selectedIndex]?.text) {
          handleAutocompleteSelect(autocompleteResults[selectedIndex].text!);
        } else {
          onChange(local);
        }
        setShowAutocomplete(false);
        setSelectedIndex(-1);
        break;
      case "Escape":
        e.preventDefault();
        setShowAutocomplete(false);
        setSelectedIndex(-1);
        inputRef.current?.blur();
        break;
    }
  };

  // 자동완성 항목 선택
  const handleAutocompleteSelect = (selectedText: string) => {
    setLocal(selectedText);
    onChange(selectedText);
    setShowAutocomplete(false);
    setSelectedIndex(-1);
  };

  // 입력 필드에 포커스 시 자동완성 보여주기
  const handleInputFocus = () => {
    if (
      debounced.length >= 2 &&
      autocompleteResults &&
      autocompleteResults.length > 0
    ) {
      setShowAutocomplete(true);
    }
  };

  return (
    <div ref={containerRef} className="relative w-full max-w-[40rem]">
      <div className="flex w-full items-center rounded-full border-2 border-gray-300 bg-white px-6 py-4 shadow-main transition-all duration-200 focus-within:border-main-500 focus-within:shadow-color hover:border-main-400">
        <SearchIcon className="h-5 w-5 text-gray-500" />
        <input
          ref={inputRef}
          className="typo-label-0 ml-3 w-full border-none text-gray-900 placeholder:text-gray-400 focus:outline-none"
          placeholder="원하는 강의를 검색해보세요"
          type="text"
          value={local}
          onChange={(e) => setLocal(e.target.value)}
          onFocus={handleInputFocus}
          onKeyDown={handleKeyDown}
        />
        {showAutocomplete &&
          autocompleteResults &&
          autocompleteResults.length > 0 && (
            <div className="ml-2 flex flex-col text-gray-400">
              <TriangleUpIcon className="h-3 w-3" />
              <TriangleDownIcon className="h-3 w-3" />
            </div>
          )}
      </div>

      {/* 자동완성 드롭다운 */}
      {showAutocomplete && (
        <div className="absolute top-full z-20 mt-2 w-full rounded-2xl border border-gray-200 bg-white shadow-main backdrop-blur-sm">
          {autocompleteResults?.map((item, index) => (
            <div
              key={index}
              className={`typo-label-2 cursor-pointer px-6 py-4 transition-all duration-150 ${
                index === selectedIndex
                  ? "bg-gradient-to-r from-main-50 to-main-70 text-main-800"
                  : "text-gray-700 hover:bg-gray-50"
              } ${index === 0 ? "rounded-t-2xl" : ""} ${index === autocompleteResults.length - 1 ? "rounded-b-2xl" : ""} ${index !== autocompleteResults.length - 1 ? "border-b border-gray-100" : ""} `}
              onClick={() => item.text && handleAutocompleteSelect(item.text)}
              onMouseEnter={() => setSelectedIndex(index)}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <SearchIcon className="h-4 w-4 text-gray-400" />
                  <span className="font-medium">{item.text || ""}</span>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="typo-label-4 text-gray-400">
                    관련도 {item.score?.toFixed(1) || "0.0"}
                  </span>
                  {index === selectedIndex && (
                    <div className="h-2 w-2 rounded-full bg-main-500"></div>
                  )}
                </div>
              </div>
            </div>
          ))}
          <div className="typo-label-4 rounded-b-2xl border-t border-gray-100 bg-gray-50 px-6 py-3 text-gray-400">
            <div className="flex items-center justify-between">
              <span>↑↓ 방향키로 선택, Enter로 검색</span>
              <span>ESC로 닫기</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SearchBar;
