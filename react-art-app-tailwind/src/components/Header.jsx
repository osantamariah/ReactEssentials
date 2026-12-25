import logo from '../assets/logo.png';

export default function Header() {
  return (
    <header className="flex flex-col items-center justify-center mt-8 mb-8 md:mb-16">
      <img
        src={logo}
        alt="A canvas"
        className="object-contain mb-8 w-44 h-44"
      />
      <h1
        className="text-2xl font-semibold tracking-[0.4em] text-center uppercase text-[#9a3412] font-['Pacifico'] m-0 md:text-3xl"
      >
        ReactArt
      </h1>
      <p className="text-center text-[#a39191] m-0">
        A community of artists and art-lovers.
      </p>
    </header>
  );
}
