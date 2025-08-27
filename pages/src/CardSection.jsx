import React from "react";

const CardSection = () => {
  return (
    <section
      id="card"
      className=" py-16 min-h-screen flex flex-col justify-center items-center"
    >
      <div className="container mx-auto grid grid-cols-1 md:grid-cols-2 gap-8 justify-center">
        {/* Card 1 */}
        <div className="max-w-sm rounded-lg shadow mx-auto bg-[#ffa53b] w-[450px] h-[400px] relative">
          {" "}
          {/* Increased width */}
          <a href="/storySelection" rel="noopener noreferrer">
            <div className="h-48 rounded-t-lg bg-gradient-to-b from-orange-400 to-orange-600"></div>{" "}
            {/* Increased height */}
          </a>
          <div className="p-5 h-full flex flex-col justify-between">
            <div>
              <a href="/storySelection" rel="noopener noreferrer">
                <h5 className="mb-2 text-3xl font-bold tracking-tight text-gray-900 dark:text-white">
                  Story Time Adventures!
                </h5>{" "}
                {/* Increased font size */}
              </a>
              <p className="mb-1 font-normal text-white dark:text-white">
                Let's Dive into a Story!
              </p>
            </div>
            <a
              href="/storySelection"
              rel="noopener noreferrer"
              className="absolute bottom-5 right-5 inline-flex items-center px-4 py-2 text-sm font-medium text-center rounded-lg focus:ring-4 focus:outline-none focus:ring-orange-300 bg-[#F0F4FC] text-[#FF8C00] hover:bg-[#FF8C00] hover:text-[#F0F4FC] w-[120px]"
            >
              Lets Go!
              <svg
                className="rtl:rotate-180 w-3.5 h-3.5 ms-2"
                aria-hidden="true"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 14 10"
              >
                <path
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M1 5h12m0 0L9 1m4 4L9 9"
                />
              </svg>
            </a>
          </div>
        </div>

        {/* Card 2 */}
        <div className="max-w-sm rounded-lg shadow bg-[#9c84ff] mx-auto w-[450px] h-[400px] relative">
          {" "}
          {/* Increased width */}
          <a href="/testSelection" rel="noopener noreferrer">
            <div className="h-48 rounded-t-lg bg-gradient-to-b from-purple-400 to-purple-600"></div>{" "}
          </a>
          <div className="p-5 h-full flex flex-col justify-between">
            <div>
              <a href="/testSelection" rel="noopener noreferrer">
                <h5 className="mb-2 text-3xl font-bold tracking-tight text-gray-900 dark:text-white">
                  Test Your Reading Superpowers!
                </h5>{" "}
                {/* Increased font size */}
              </a>
              <p className="mb-1 font-normal text-white dark:text-white">
                Unlock the Quiz Quest!
              </p>
            </div>
            <a
              href="/testSelection"
              rel="noopener noreferrer"
              className="absolute bottom-5 right-5 inline-flex items-center px-4 py-2 text-sm font-medium text-center rounded-lg focus:ring-4 focus:outline-none focus:ring-blue-300 bg-[#F0F4FC] text-[#9c84ff] hover:bg-[#9c34ff] hover:text-[#f0f4fc] w-[120px]" // Increased width
            >
              Lets Go!
              <svg
                className="rtl:rotate-180 w-3.5 h-3.5 ms-2"
                aria-hidden="true"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 14 10"
              >
                <path
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M1 5h12m0 0L9 1m4 4L9 9"
                />
              </svg>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
};

export default CardSection;
