import { useState } from "react";

export default function Player({ name, symbol, isActive, onChangeName }) {
  const [isEditing, setIsEditing] = useState(false);

  function handleEditClick() {
    // El updater recibe el valor actual y lo invierte para alternar edicion.
    setIsEditing((editing) => !editing);
  }

  function handleNameChange(event) {
    onChangeName(symbol, event.target.value);
  }
  
  function showOrEditPlayerName() {
    return isEditing ? (
      <input
        type="text"
        required
        value={name}
        onChange={handleNameChange}
      />
    ) : (
      <span className="player-name">{name}</span>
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
