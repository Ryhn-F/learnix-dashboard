import Image from "next/image";
import React from "react";

const Navbar = () => {
  return (
    <nav className="sticky top-0 z-50 w-full bg-transparent">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Image src="/logo.svg" alt="Learnix Logo" width={32} height={32} />
          <span className="text-xl font-bold">Learnix</span>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
