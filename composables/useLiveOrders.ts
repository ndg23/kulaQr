// La base diffuse un signal à chaque changement de commande (bdd/migration_securite_commandes.sql).
// Sujets : orders:<établissement> pour le personnel, order:<commande> pour le client.
export const useLiveOrders = () => {
  const supabase = useSupabaseClient()
  let channel: any = null
  let timer: ReturnType<typeof setTimeout> | null = null

  const stop = () => {
    if (timer) clearTimeout(timer)
    if (channel) supabase.removeChannel(channel)
    channel = null
    timer = null
  }

  const listen = (topic: string, onChange: () => void) => {
    stop()
    // Une commande et ses articles envoient plusieurs signaux : on ne recharge qu'une fois
    const schedule = () => {
      if (timer) clearTimeout(timer)
      timer = setTimeout(onChange, 300)
    }
    channel = supabase
      .channel(topic)
      .on('broadcast', { event: 'change' }, schedule)
      .subscribe((status: string) => {
        if (status === 'SUBSCRIBED') schedule()
      })
  }

  onUnmounted(stop)
  return { listen, stop }
}
