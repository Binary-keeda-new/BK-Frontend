import { HiOutlineMagnifyingGlass } from "react-icons/hi2";

type SearchBarProps = {
  searchTerm: string;
  setSearchTerm: React.Dispatch<React.SetStateAction<string>>;
};
export default function SearchBar({
  searchTerm,
  setSearchTerm,
}: SearchBarProps) {
  return (
    <div className="relative w-full">
      <input
        type="text"
        placeholder="Search products..."
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        className="
        w-full
        bg-[#13141c]
        border
        border-[#1e293b]
        rounded-none
        px-4
        py-2.5
        pr-11
        text-sm
        text-white
        placeholder:text-gray-400
        outline-none
        focus:border-orange-500
        transition-colors
        "
      />

      <HiOutlineMagnifyingGlass
        className="
        absolute
        right-3.5
        top-1/2
        -translate-y-1/2
        text-gray-400
        text-lg
        pointer-events-none
        "
      />
    </div>
  );
}