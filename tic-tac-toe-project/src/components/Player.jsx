import { useState } from "react";

export default function Player({ name, symbol, isActive }) {
  const [isEditing, setIsEditing] = useState(false);
  const [playerName, setPlayerName] = useState(name);

  function handleEditClick() {
    setIsEditing((editing) => !editing);
  }

  function handleNameChange(event) {
    setPlayerName(event.target.value);
  }
  
  function showOrEditPlayerName() {
    return isEditing ? (
      <input
        type="text"
        required
        value={playerName}
        onChange={handleNameChange}
      />
    ) : (
      <span className="player-name">{playerName}</span>
    );
  }

  return (
    <li className={isActive ? 'active' : undefined}>
      <span className="player">
        {showOrEditPlayerName()}
        <span className="player-symbol">{symbol}</span>
      </span>
      <button onClick={handleEditClick}>{isEditing ? "Save" : "Edit"}</button>
    </li>
  );
}
