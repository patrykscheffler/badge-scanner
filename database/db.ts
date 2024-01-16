import { openDatabase } from "expo-sqlite";
import useStore from "../stores/useStore";

export const db = openDatabase("db");

export const prepareDatabase = () => {
  db.transaction((tx) => {
    tx.executeSql(
      "CREATE TABLE IF NOT EXISTS badges (hash text PRIMARY KEY NOT NULL, accreditation int);",
      []
    );
  });
};

export const updateDatabase = (database: any[]) => {
  if (!database) return;

  const values = database
    .map(({ hash, accreditation }) => `("${hash}", ${accreditation})`)
    .join(",");

  db.transaction((tx) => {
    tx.executeSql(
      `INSERT INTO badges (hash, accreditation) VALUES ${values}
        ON CONFLICT (hash) DO UPDATE 
        SET accreditation = EXCLUDED.accreditation;`,
      []
    );

    tx.executeSql("SELECT * FROM badges", [], (_, { rows: { _array } }) =>
      useStore.setState({
        database: { lastUpdate: new Date(), badges: _array?.length },
        isScanning: true,
      })
    );
  });
};

export const getBadge = (hash: string): Promise<any> => {
  return new Promise((resolve, reject) => {
    db.exec(
      [{ sql: "SELECT * FROM badges WHERE hash LIKE ?", args: [hash] }],
      false,
      (error, result) => {
        if (error) return reject(error);
        if (result?.[0]?.error) return reject(result[0].error);
        resolve(result?.[0]?.rows?.[0]);
      }
    );
  });
};

export const clearDatase = () => {
  db.exec(
    [{ sql: "DELETE FROM badges;", args: [] }],
    false,
    (error, result) => {
      useStore.setState({
        database: { lastUpdate: new Date(), badges: 0 },
      });
    }
  );
};
