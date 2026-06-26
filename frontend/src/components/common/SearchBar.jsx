import React, { useState, useEffect, useRef } from "react";

const SearchBar = ({
  onSearch,
  onClear,
  initialSearch = "",
  initialCategory = "",
  initialSortBy = "newest",
}) => {
  const [searchTerm, setSearchTerm] = useState(initialSearch);
  const [category, setCategory] = useState(initialCategory);
  const [sortBy, setSortBy] = useState(initialSortBy);
  const inputRef = useRef(null);

  useEffect(() => {
    // Focus the input on mount
    if (inputRef.current) {
      inputRef.current.focus();
    }
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    onSearch({ searchTerm, category, sortBy });
  };

  const handleClear = () => {
    setSearchTerm("");
    setCategory("");
    setSortBy("newest");
    onClear();
    if (inputRef.current) {
      inputRef.current.focus();
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}
    >
      <input
        ref={inputRef}
        type="text"
        placeholder="Search posts..."
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        style={{
          flex: 1,
          padding: "10px",
          border: "1px solid #ddd",
          borderRadius: "5px",
          minWidth: "150px",
        }}
      />
      <input
        type="text"
        placeholder="Category..."
        value={category}
        onChange={(e) => setCategory(e.target.value)}
        style={{
          padding: "10px",
          border: "1px solid #ddd",
          borderRadius: "5px",
          width: "150px",
        }}
      />
      <select
        value={sortBy}
        onChange={(e) => setSortBy(e.target.value)}
        style={{
          padding: "10px",
          border: "1px solid #ddd",
          borderRadius: "5px",
        }}
      >
        <option value="newest">Newest</option>
        <option value="oldest">Oldest</option>
        <option value="popular">Most Popular</option>
      </select>
      <button type="submit" className="btn btn-primary">
        Search
      </button>
      <button
        type="button"
        className="btn"
        style={{ background: "#6c757d", color: "white" }}
        onClick={handleClear}
      >
        Clear
      </button>
    </form>
  );
};

export default SearchBar;
