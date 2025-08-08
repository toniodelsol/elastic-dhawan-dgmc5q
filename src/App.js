import React, { useState } from "react";

const styles = {
  container: {
    maxWidth: 1200,
    margin: "auto",
    padding: 20,
    fontFamily: "sans-serif",
  },
  pouleBox: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: 20,
    marginBottom: 40,
  },
  card: {
    border: "1px solid #888",
    borderRadius: 6,
    padding: 12,
    width: "100%",
  },
  title: { textAlign: "center" },
  button: { padding: "8px 16px", marginTop: 16, cursor: "pointer" },
  row: {
    display: "grid",
    gridTemplateColumns: "1fr 50px 20px 50px 1fr",
    alignItems: "center",
    gap: 8,
    marginBottom: 6,
  },
  rowNameLeft: { textAlign: "right", paddingRight: 8 },
  rowNameRight: { textAlign: "left", paddingLeft: 8 },
  input: { width: 50, padding: 4 },
  table: {
    width: "100%",
    borderCollapse: "collapse",
    marginTop: 10,
    fontSize: 14,
  },
  thtd: {
    border: "1px solid #ccc",
    padding: "4px 8px",
    textAlign: "center",
  },
};

export default function App() {
  const [phase, setPhase] = useState("inscription");
  const [poules, setPoules] = useState({
    "POULE 1": ["", "", "", ""],
    "POULE 2": ["", "", "", ""],
    "POULE 3": ["", "", "", ""],
    "POULE 4": ["", "", "", ""],
  });
  const [matchsParPoule, setMatchsParPoule] = useState({});
  const [scores, setScores] = useState({});
  const [finalMatches, setFinalMatches] = useState({});
  const [finalScores, setFinalScores] = useState({});
  const [semiFinalWinners, setSemiFinalWinners] = useState([]);
  const [quarterFinalWinners, setQuarterFinalWinners] = useState([]);

  const handleEquipeChange = (p, i, val) => {
    setPoules((prev) => ({
      ...prev,
      [p]: prev[p].map((e, idx) => (idx === i ? val : e)),
    }));
  };

  const handleScoreChange = (poule, matchId, team, value) => {
    setScores((prev) => ({
      ...prev,
      [poule]: {
        ...prev[poule],
        [matchId]: {
          ...prev[poule]?.[matchId],
          [team]: value,
        },
      },
    }));
  };

  const generateMatches = (teams) => {
    const list = [];
    for (let i = 0; i < teams.length; i++) {
      for (let j = i + 1; j < teams.length; j++) {
        const a = teams[i];
        const b = teams[j];
        if (a.trim() && b.trim()) {
          const id = `${a}__vs__${b}`;
          list.push({ id, teamA: a, teamB: b });
        }
      }
    }
    return list.sort(() => Math.random() - 0.5);
  };

  const calculateStats = (poule) => {
    const stats = {};
    const matches = matchsParPoule[poule] || [];
    const currentScores = scores[poule] || {};
    poules[poule].forEach((team) => {
      if (team.trim()) {
        stats[team] = {
          scored: 0,
          conceded: 0,
          victories: 0,
        };
      }
    });
    matches.forEach(({ id, teamA, teamB }) => {
      const match = currentScores[id] || {};
      const a = Number(match[teamA]) || 0;
      const b = Number(match[teamB]) || 0;
      stats[teamA].scored += a;
      stats[teamA].conceded += b;
      stats[teamB].scored += b;
      stats[teamB].conceded += a;
      if (a > b) stats[teamA].victories += 1;
      if (b > a) stats[teamB].victories += 1;
    });
    return stats;
  };

  const lancerTournoi = () => {
    const matchs = {};
    Object.entries(poules).forEach(([poule, equipes]) => {
      const valides = equipes.filter((e) => e.trim());
      matchs[poule] = generateMatches(valides);
    });
    setMatchsParPoule(matchs);
    setPhase("poules");
  };

  const getTopTeams = () => {
    const topTeams = [];
    Object.entries(poules).forEach(([poule, teams]) => {
      const stats = calculateStats(poule);
      const sortedTeams = Object.entries(stats).sort(([, a], [, b]) => {
        if (b.victories !== a.victories) return b.victories - a.victories;
        const gaA = a.scored - a.conceded;
        const gaB = b.scored - b.conceded;
        if (gaB !== gaA) return gaB - gaA;
        return b.scored - a.scored;
      });

      if (sortedTeams.length > 0) {
        topTeams.push(sortedTeams[0][0]);
      }
      if (sortedTeams.length > 1) {
        topTeams.push(sortedTeams[1][0]);
      }
    });
    return topTeams;
  };

  const generateFinalMatches = () => {
    const filledPoules = Object.entries(poules).filter(
      ([poule, teams]) => teams.filter((team) => team.trim()).length > 0
    );

    const topTeams = getTopTeams();
    const shuffledTeams = [...topTeams].sort(() => Math.random() - 0.5);
    const matches = {};

    if (filledPoules.length === 2) {
      matches.semiFinals = [
        {
          id: `${shuffledTeams[0]}__vs__${shuffledTeams[2]}`,
          teamA: shuffledTeams[0],
          teamB: shuffledTeams[2],
        },
        {
          id: `${shuffledTeams[1]}__vs__${shuffledTeams[3]}`,
          teamA: shuffledTeams[1],
          teamB: shuffledTeams[3],
        },
      ];
    } else if (shuffledTeams.length === 8) {
      matches.quarterFinals = [
        {
          id: `${shuffledTeams[0]}__vs__${shuffledTeams[1]}`,
          teamA: shuffledTeams[0],
          teamB: shuffledTeams[1],
        },
        {
          id: `${shuffledTeams[2]}__vs__${shuffledTeams[3]}`,
          teamA: shuffledTeams[2],
          teamB: shuffledTeams[3],
        },
        {
          id: `${shuffledTeams[4]}__vs__${shuffledTeams[5]}`,
          teamA: shuffledTeams[4],
          teamB: shuffledTeams[5],
        },
        {
          id: `${shuffledTeams[6]}__vs__${shuffledTeams[7]}`,
          teamA: shuffledTeams[6],
          teamB: shuffledTeams[7],
        },
      ];
    }

    setFinalMatches(matches);
    setPhase("finals");
  };

  const handleFinalScoreChange = (phase, matchId, team, value) => {
    setFinalScores((prev) => ({
      ...prev,
      [phase]: {
        ...prev[phase],
        [matchId]: {
          ...prev[phase]?.[matchId],
          [team]: value,
        },
      },
    }));
  };

  const determineQuarterFinalWinners = () => {
    const winners = [];
    if (finalMatches.quarterFinals) {
      finalMatches.quarterFinals.forEach(({ id, teamA, teamB }) => {
        const scoreA = Number(finalScores.quarterFinals?.[id]?.[teamA]) || 0;
        const scoreB = Number(finalScores.quarterFinals?.[id]?.[teamB]) || 0;
        winners.push(scoreA > scoreB ? teamA : teamB);
      });
    }
    setQuarterFinalWinners(winners);
    return winners;
  };

  const generateSemiFinalMatches = () => {
    const winners = determineQuarterFinalWinners();
    if (winners.length === 4) {
      const semiFinalMatches = [
        {
          id: `${winners[0]}__vs__${winners[1]}`,
          teamA: winners[0],
          teamB: winners[1],
        },
        {
          id: `${winners[2]}__vs__${winners[3]}`,
          teamA: winners[2],
          teamB: winners[3],
        },
      ];
      setFinalMatches((prev) => ({
        ...prev,
        semiFinals: semiFinalMatches,
      }));
    }
  };

  const determineSemiFinalWinners = () => {
    const winners = [];
    if (finalMatches.semiFinals) {
      finalMatches.semiFinals.forEach(({ id, teamA, teamB }) => {
        const scoreA = Number(finalScores.semiFinals?.[id]?.[teamA]) || 0;
        const scoreB = Number(finalScores.semiFinals?.[id]?.[teamB]) || 0;
        winners.push(scoreA > scoreB ? teamA : teamB);
      });
    }
    setSemiFinalWinners(winners);
    return winners;
  };

  const generateFinalMatch = () => {
    const winners = determineSemiFinalWinners();
    if (winners.length === 2) {
      const finalMatch = {
        id: `${winners[0]}__vs__${winners[1]}`,
        teamA: winners[0],
        teamB: winners[1],
      };
      setFinalMatches((prev) => ({
        ...prev,
        final: finalMatch,
      }));
    }
  };

  if (phase === "inscription") {
    return (
      <div style={styles.container}>
        <h1 style={styles.title}>Inscription des Équipes</h1>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 20 }}>
          {Object.entries(poules).map(([poule, equipes]) => (
            <div
              key={poule}
              style={{ ...styles.card, width: "calc(50% - 20px)" }}
            >
              <h2>{poule}</h2>
              {equipes.map((equipe, i) => (
                <input
                  key={i}
                  placeholder={`Équipe ${i + 1}`}
                  value={equipe}
                  onChange={(ev) =>
                    handleEquipeChange(poule, i, ev.target.value)
                  }
                  style={{
                    ...styles.input,
                    display: "block",
                    marginBottom: 4,
                    width: "100%",
                  }}
                />
              ))}
            </div>
          ))}
        </div>
        <div style={{ textAlign: "center", clear: "both" }}>
          <button style={styles.button} onClick={lancerTournoi}>
            Lancer le tournoi
          </button>
        </div>
      </div>
    );
  }

  if (phase === "poules") {
    return (
      <div style={styles.container}>
        <h1 style={styles.title}>Matchs & Résultats</h1>
        {Object.entries(matchsParPoule).map(([poule, matchs]) => {
          const stats = calculateStats(poule);
          return (
            <div key={poule} style={styles.pouleBox}>
              <div style={{ ...styles.card, width: "50%" }}>
                <h3>{poule}</h3>
                {matchs.map(({ id, teamA, teamB }) => (
                  <div key={id} style={styles.row}>
                    <span style={styles.rowNameLeft}>{teamA}</span>
                    <input
                      type="number"
                      value={scores[poule]?.[id]?.[teamA] || ""}
                      onChange={(e) =>
                        handleScoreChange(poule, id, teamA, e.target.value)
                      }
                      style={styles.input}
                    />
                    <span>-</span>
                    <input
                      type="number"
                      value={scores[poule]?.[id]?.[teamB] || ""}
                      onChange={(e) =>
                        handleScoreChange(poule, id, teamB, e.target.value)
                      }
                      style={styles.input}
                    />
                    <span style={styles.rowNameRight}>{teamB}</span>
                  </div>
                ))}
              </div>
              <div style={{ ...styles.card, width: "45%" }}>
                <h4>Tableau des Résultats</h4>
                <table style={styles.table}>
                  <thead>
                    <tr>
                      <th style={styles.thtd}>Équipe</th>
                      <th style={styles.thtd}>Marcés</th>
                      <th style={styles.thtd}>Encés</th>
                      <th style={styles.thtd}>Diff</th>
                      <th style={styles.thtd}>Victoires</th>
                    </tr>
                  </thead>
                  <tbody>
                    {Object.entries(stats)
                      .sort(([, a], [, b]) => {
                        if (b.victories !== a.victories)
                          return b.victories - a.victories;
                        const gaA = a.scored - a.conceded;
                        const gaB = b.scored - b.conceded;
                        if (gaB !== gaA) return gaB - gaA;
                        return b.scored - a.scored;
                      })
                      .map(([team, s]) => (
                        <tr key={team}>
                          <td style={styles.thtd}>{team}</td>
                          <td style={styles.thtd}>{s.scored}</td>
                          <td style={styles.thtd}>{s.conceded}</td>
                          <td style={styles.thtd}>{s.scored - s.conceded}</td>
                          <td style={styles.thtd}>{s.victories}</td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </div>
          );
        })}
        <div style={{ textAlign: "center", clear: "both" }}>
          <button style={styles.button} onClick={generateFinalMatches}>
            Générer les matchs finaux
          </button>
        </div>
      </div>
    );
  }

  if (phase === "finals") {
    return (
      <div style={styles.container}>
        <h1 style={styles.title}>Matchs Finaux</h1>
        {finalMatches.quarterFinals && (
          <div>
            <h2>Quarts de finale</h2>
            {finalMatches.quarterFinals.map(({ id, teamA, teamB }) => (
              <div key={id} style={styles.row}>
                <span style={styles.rowNameLeft}>{teamA}</span>
                <input
                  type="number"
                  value={finalScores.quarterFinals?.[id]?.[teamA] || ""}
                  onChange={(e) =>
                    handleFinalScoreChange(
                      "quarterFinals",
                      id,
                      teamA,
                      e.target.value
                    )
                  }
                  style={styles.input}
                />
                <span>-</span>
                <input
                  type="number"
                  value={finalScores.quarterFinals?.[id]?.[teamB] || ""}
                  onChange={(e) =>
                    handleFinalScoreChange(
                      "quarterFinals",
                      id,
                      teamB,
                      e.target.value
                    )
                  }
                  style={styles.input}
                />
                <span style={styles.rowNameRight}>{teamB}</span>
              </div>
            ))}
            <button style={styles.button} onClick={generateSemiFinalMatches}>
              Générer les demi-finales
            </button>
          </div>
        )}
        {finalMatches.semiFinals && (
          <div>
            <h2>Demi-finales</h2>
            {finalMatches.semiFinals.map(({ id, teamA, teamB }) => (
              <div key={id} style={styles.row}>
                <span style={styles.rowNameLeft}>{teamA}</span>
                <input
                  type="number"
                  value={finalScores.semiFinals?.[id]?.[teamA] || ""}
                  onChange={(e) =>
                    handleFinalScoreChange(
                      "semiFinals",
                      id,
                      teamA,
                      e.target.value
                    )
                  }
                  style={styles.input}
                />
                <span>-</span>
                <input
                  type="number"
                  value={finalScores.semiFinals?.[id]?.[teamB] || ""}
                  onChange={(e) =>
                    handleFinalScoreChange(
                      "semiFinals",
                      id,
                      teamB,
                      e.target.value
                    )
                  }
                  style={styles.input}
                />
                <span style={styles.rowNameRight}>{teamB}</span>
              </div>
            ))}
            <button style={styles.button} onClick={generateFinalMatch}>
              Générer la finale
            </button>
          </div>
        )}
        {finalMatches.final && (
          <div>
            <h2>Finale</h2>
            <div style={styles.row}>
              <span style={styles.rowNameLeft}>{finalMatches.final.teamA}</span>
              <input
                type="number"
                value={
                  finalScores.final?.[finalMatches.final.id]?.[
                    finalMatches.final.teamA
                  ] || ""
                }
                onChange={(e) =>
                  handleFinalScoreChange(
                    "final",
                    finalMatches.final.id,
                    finalMatches.final.teamA,
                    e.target.value
                  )
                }
                style={styles.input}
              />
              <span>-</span>
              <input
                type="number"
                value={
                  finalScores.final?.[finalMatches.final.id]?.[
                    finalMatches.final.teamB
                  ] || ""
                }
                onChange={(e) =>
                  handleFinalScoreChange(
                    "final",
                    finalMatches.final.id,
                    finalMatches.final.teamB,
                    e.target.value
                  )
                }
                style={styles.input}
              />
              <span style={styles.rowNameRight}>
                {finalMatches.final.teamB}
              </span>
            </div>
          </div>
        )}
      </div>
    );
  }
}
