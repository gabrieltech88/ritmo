import { IoBookOutline, IoBriefcaseOutline, IoHeartOutline, IoPersonOutline, IoTimeOutline } from "react-icons/io5"
import { RiStackLine } from "react-icons/ri"
import type { CategoryIcon } from "./categoryMock"

export const iconOptions = [
    { id: "book", label: "Livro", Icon: IoBookOutline },
    { id: "work", label: "Pasta", Icon: IoBriefcaseOutline },
    { id: "person", label: "Pessoa", Icon: IoPersonOutline },
    { id: "heart", label: "Coração", Icon: IoHeartOutline },
    { id: "time", label: "Relógio", Icon: IoTimeOutline },
    { id: "layers", label: "Camadas", Icon: RiStackLine },
] as const satisfies ReadonlyArray<{ id: CategoryIcon; label: string; Icon: typeof IoBookOutline }>
