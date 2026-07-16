import { Entity, PrimaryGeneratedColumn, Column, ManyToOne } from "typeorm";
import { Cliente } from "./Cliente";

@Entity("veiculos")
export class Veiculo {
    @PrimaryGeneratedColumn()
    id!: number;

    @Column({ unique: true })
    placa!: string;

    @Column()
    modelo!: string;

    @Column()
    marca!: string;

    @Column()
    setorOficina!: string; // Mecânica, Pintura ou Chapeação

    @Column({ nullable: true })
    fotoUrl?: string;

    // Muitos veículos podem pertencer a um único cliente
    @ManyToOne(() => Cliente, (cliente) => cliente.veiculos, { onDelete: "CASCADE" })
    cliente!: Cliente;
}