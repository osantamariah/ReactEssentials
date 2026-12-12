import { useState } from "react";
import Header from "./components/Header";
import UserInput from "./components/UserInput";
import Results from "./components/Results";
import { calculateInvestmentResults } from "./util/investment";

function App() {
  const [investmentData, setInvestmentData] = useState({
    initialInvestment: 10000,
    annualInvestment: 1200,
    expectedReturn: 6,
    duration: 10,
  });

  const results = calculateInvestmentResults(investmentData);

  function handleInputChange(identifier, newValue) {
    setInvestmentData((previousData) => ({
      ...previousData,
      [identifier]: Number(newValue),
    }));
  }

  function showResults() {
    return investmentData.duration < 1 ? (
      <p className="center">Please enter a duration greater than zero.</p>
    ) : (
      <Results investmentResults={results} investmentData={investmentData} />
    );
  }

  return (
    <main>
      <Header title="React Investment Calculator" />
      <UserInput investmentData={investmentData} onChange={handleInputChange} />
      {showResults()}
    </main>
  );
}

export default App;
