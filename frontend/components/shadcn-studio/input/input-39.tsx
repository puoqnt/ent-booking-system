"use client";

import { useEffect, useId, useRef, useState } from "react";

import { LoaderCircleIcon, SearchIcon, X } from "lucide-react";

import { Input } from "@/components/ui/input";

const InputSearch = () => {
  const [value, setValue] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isClose, setIsClose] = useState(false);

  const inputRef = useRef<HTMLInputElement>(null);
  const id = useId();

  const handleClear = () => {
    setValue("");
    setIsClose(false);
    inputRef.current?.focus();
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const searchValue = e.target.value;
    if (!searchValue.startsWith(" ")) {
      setValue(searchValue);
      setIsLoading(true);
      setIsClose(false);
    }
  };

  useEffect(() => {
    if (value) {
      const timer = setTimeout(() => {
        setIsLoading(false);
        setIsClose(true);
      }, 500);

      return () => clearTimeout(timer);
    }
  }, [value]);

  return (
    <div className="w-full max-w-xs space-y-2 bg-muted rounded-md">
      <div className="relative">
        <div className="text-muted-foreground pointer-events-none absolute inset-y-0 left-0 flex items-center justify-center pl-3 peer-disabled:opacity-50">
          <SearchIcon className="size-4" />
          <span className="sr-only">Search</span>
        </div>
        <Input
          id={id}
          ref={inputRef}
          type="search"
          placeholder="Tìm kiếm..."
          value={value}
          onChange={handleChange}
          className="peer px-9 [&::-webkit-search-cancel-button]:appearance-none [&::-webkit-search-decoration]:appearance-none [&::-webkit-search-results-button]:appearance-none [&::-webkit-search-results-decoration]:appearance-none"
        />
        {isLoading && (
          <div className="text-muted-foreground pointer-events-none absolute inset-y-0 right-0 flex items-center justify-center pr-3 peer-disabled:opacity-50">
            <LoaderCircleIcon className="size-4 animate-spin" />
            <span className="sr-only">Loading...</span>
          </div>
        )}
        {isClose && (
          <button
            className="text-muted-foreground cursor-pointer absolute inset-y-0 right-0 flex items-center justify-center pr-3 peer-disabled:opacity-50"
            onClick={() => handleClear()}
          >
            <X className="size-4" />
            <span className="sr-only">Search</span>
          </button>
        )}
      </div>
    </div>
  );
};

export default InputSearch;
