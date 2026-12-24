import styled from 'styled-components';
import logo from '../assets/logo.png';

const HeaderContainer = styled.header`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  margin-top: 2rem;
  margin-bottom: 2rem;

  @media (min-width: 768px) {
    margin-bottom: 4rem;
  }
`;

const HeaderImg = styled.img`
  object-fit: contain;
  margin-bottom: 2rem;
  width: 11rem;
  height: 11rem;
`;

const HeaderTitle = styled.h1`
  font-size: 1.5rem;
  font-weight: 600;
  letter-spacing: 0.4em;
  text-align: center;
  text-transform: uppercase;
  color: #9a3412;
  font-family: 'Pacifico', cursive;
  margin: 0;

  @media (min-width: 768px) {
    font-size: 2.25rem;
  }
`;

const HeaderText = styled.p`
  text-align: center;
  color: #a39191;
  margin: 0;
`;

export default function Header() {
  return (
    <HeaderContainer>
      <HeaderImg src={logo} alt="A canvas" />
      <HeaderTitle>ReactArt</HeaderTitle>
      <HeaderText>A community of artists and art-lovers.</HeaderText>
    </HeaderContainer>
  );
}
