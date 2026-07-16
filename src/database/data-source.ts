import "reflect-metadata";
import { DataSource } from "typeorm";
import { Cliente } from "../entities/Cliente";
import { Veiculo } from "../entities/Veiculo";

export const AppDataSource = new DataSource({
    type: "sqlite",
    database: "database.sqlite",
    synchronize: true, 
    logging: false,
    entities: [Cliente, Veiculo],
});