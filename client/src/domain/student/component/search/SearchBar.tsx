import { useEffect, useState, useRef } from "react";
import SearchIcon from "@/assets/icons/default/search.svg?react";
import { getAutocomplete } from "@/domain/student/api/lectures";
import { useQuery } from "@tanstack/react-query";
import { useDebouncedValue } from "@/shared/hook/useDebouncedValue.ts";

interface SearchBarProps {
  value: string;
  onChange: (q: string) => void;
}

const SearchBar = ({ value, onChange }: SearchBarProps) => {
  const [local, setLocal] = useState(value);
  const [showAutocomplete, setShowAutocomplete] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const [isFocused, setIsFocused] = useState(false); // 포커스 상태 추가
  const debounced = useDebouncedValue(local, 300);
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // 자동완성 API 호출
  const { data: autocompleteResults } = useQuery({
    queryKey: ["autocomplete", debounced],
    queryFn: () => getAutocomplete(debounced, 8),
    enabled: debounced.length >= 2, // 2글자 이상일 때만 호출
    staleTime: 5 * 60 * 1000, // 5분 캐시
  });

  useEffect(() => {
    setLocal(value);
  }, [value]);

  // 자동완성 결과가 있을 때만 보여주기
  useEffect(() => {
    setShowAutocomplete(
      isFocused &&
        debounced.length >= 2 &&
        Boolean(autocompleteResults && autocompleteResults.length > 0)
    );
    setSelectedIndex(-1); // 새로운 결과가 나오면 선택 초기화
  }, [debounced, autocompleteResults, isFocused]);

  // 외부 클릭 시 자동완성 숨기기
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setShowAutocomplete(false);
        setSelectedIndex(-1);
        setIsFocused(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  // 키보드 네비게이션 처리
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.nativeEvent.isComposing) {
      return;
    }

    if (!showAutocomplete || !autocompleteResults?.length) {
      if (e.key === "Enter") {
        e.preventDefault();
        onChange(local);
        inputRef.current?.blur();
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
        inputRef.current?.blur();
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

  const handleInputFocus = () => {
    setIsFocused(true);
  };

  // 블러 시 상태 업데이트
  const handleInputBlur = () => {
    // 약간 지연해서 클릭 이벤트 처리할 시간 제공
    setTimeout(() => {
      setIsFocused(false);
    }, 150);
  };

  return (
    <div ref={containerRef} className="relative w-full max-w-[40rem]">
      <div className="flex w-full items-center rounded-full border-2 border-gray-300 bg-white px-6 py-4 transition-all duration-200">
        <SearchIcon className="h-[1.5rem] w-[1.5rem] text-gray-500" />
        <input
          ref={inputRef}
          className="typo-body-3 ptext-gray-900 laceholder:text-gray-400 ml-3 w-full border-none py-[0.9rem] focus:outline-none"
          placeholder="원하는 강의를 검색해보세요"
          type="text"
          value={local}
          onChange={(e) => setLocal(e.target.value)}
          onFocus={handleInputFocus}
          onBlur={handleInputBlur}
          onKeyDown={handleKeyDown}
        />
      </div>

      {/* 자동완성 드롭다운 */}
      {showAutocomplete && (
        <div className="absolute top-full z-20 mt-2 w-full rounded-2xl border border-gray-200 bg-white backdrop-blur-sm">
          {autocompleteResults?.map((item, index) => (
            <div
              key={index}
              className={`typo-label-2 cursor-pointer px-6 py-[0.8rem] transition-all duration-150 ${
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
                  <span className="typo-label-0">{item.text || ""}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default SearchBar;
