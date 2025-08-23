const Footer = () => {
  return (
    <footer className="mt-auto mb-[1.5rem] w-full bg-bg text-gray-600">
      <div className="mx-auto w-full max-w-[1290px] px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center gap-4 py-6 md:py-8">
          <a
            href="/"
            className="mr-auto flex items-center gap-2 font-semibold text-gray-900"
          >
            <span>🌱🌱🌱</span>
            <span>Team SockThree</span>
          </a>

          <div className="ml-auto flex items-center gap-3">
            <a
              href="https://github.com/softeerbootcamp-6th/Team3-SockThree"
              aria-label="GitHub"
              className="rounded-md p-2 text-gray-500 transition-colors hover:bg-gray-100 hover:text-gray-900"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-[1.5rem] w-[1.5rem]"
                viewBox="0 0 24 24"
                fill="currentColor"
              >
                <path d="M12 .5A12 12 0 0 0 0 12.62c0 5.35 3.44 9.88 8.21 11.48.6.12.82-.27.82-.6v-2.15c-3.34.74-4.04-1.63-4.04-1.63-.55-1.43-1.35-1.8-1.35-1.8-1.1-.78.08-.76.08-.76 1.22.09 1.86 1.27 1.86 1.27 1.08 1.92 2.83 1.37 3.52 1.05.11-.81.42-1.37.76-1.68-2.67-.32-5.47-1.4-5.47-6.24 0-1.38.46-2.5 1.23-3.38-.12-.31-.54-1.59.12-3.3 0 0 1.02-.34 3.34 1.29.98-.28 2.03-.42 3.07-.42s2.09.14 3.07.42c2.32-1.63 3.34-1.29 3.34-1.29.66 1.71.24 2.99.12 3.3.77.88 1.23 2 1.23 3.38 0 4.86-2.81 5.91-5.49 6.23.43.38.81 1.12.81 2.26v3.35c0 .33.22.73.83.6A12.12 12.12 0 0 0 24 12.62 12 12 0 0 0 12 .5Z" />
              </svg>
            </a>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-gray-100 py-4 text-xs text-gray-500">
          <p>© 2025 SockThree, 소프티어 부트캠프 6기</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
