import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from "typeorm";
import { Veiculo } from "./Veiculo";

@Entity("clientes")
export class Cliente {
    @PrimaryGeneratedColumn()
    id!: number;

    @Column()
    nome!: string;

    @Column()
    telefone!: string;

    @Column({ unique: true })
    cpf!: string;

    // Um cliente pode ter vários veículos associados a ele
    // O cascade permite salvar o cliente e o veículo juntos na mesma query
    @OneToMany(() => Veiculo, (veiculo) => veiculo.cliente, { cascade: true })
    veiculos!: Veiculo[];
}