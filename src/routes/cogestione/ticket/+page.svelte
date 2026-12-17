<script lang="ts">
  const { data } = $props()
  const { user, ticket, eventDays, eventName, qrCode } = data

  let qrDialog: HTMLDialogElement

  function formatDate(date: string): string {
    return new Date(date).toLocaleDateString('it-IT', {
      weekday: 'long',
      day: 'numeric',
      month: 'long'
    })
  }

  // Database times come as HH:MM:SS
  function formatTime(time: string): string {
    return time.slice(0, 5)
  }

  // The content fills the dialog, so only backdrop clicks target the dialog itself
  function closeOnBackdrop(event: MouseEvent) {
    if (event.target === qrDialog) {
      qrDialog.close()
    }
  }
</script>

<div class="container">
  <article class="ticket">
    <section class="main">
      <header>
        <h1>{eventName}</h1>
        <p>Without cogestione there is no Esperia</p>
      </header>

      <dl class="details">
        <div class="student">
          <dt>Studente</dt>
          <dd class="name">{user.surname} {user.name}</dd>
        </div>

        <div>
          <dt>Ruolo</dt>
          <dd>{user.roles.join(', ')}</dd>
        </div>

        <div>
          <dt>Classe</dt>
          <dd>{user.class}</dd>
        </div>

        <div class="wide">
          <dt>Giorni</dt>
          {#each eventDays as day}
            <dd class="day">
              <span>{formatDate(day.date)}</span>
              <span class="time">{formatTime(day.start)} - {formatTime(day.end)}</span>
            </dd>
          {/each}
        </div>
      </dl>

      <p class="note">
        <strong>Importante:</strong> il ticket è personale e vale per tutti i giorni dell'evento, non condividerlo con nessuno
      </p>
    </section>

    <section class="stub">
      <p class="label">Mostra all'ingresso</p>

      <button class="qr" onclick={() => qrDialog.showModal()} title="Ingrandisci QR code">
        <img src={qrCode} alt="QR code del ticket">
      </button>

      <p class="code">{ticket.id}</p>
    </section>
  </article>
</div>

<!-- Esc already closes the dialog natively, the click only adds closing from the backdrop -->
<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_noninteractive_element_interactions -->
<dialog bind:this={qrDialog} onclick={closeOnBackdrop}>
  <div class="enlarged">
    <button class="close" onclick={() => qrDialog.close()}>
      <img src="/images/navbar/close.svg" alt="Chiudi">
    </button>

    <img class="qr-image" src={qrCode} alt="QR code del ticket">
    <p class="code">{ticket.id}</p>
  </div>
</dialog>

<style>
  .container {
    container-type: inline-size;
    min-height: calc(100svh - 200px);
    display: flex;
    justify-content: center;
    align-items: center;
  }

  .ticket {
    /* Radius of the half circles cut on the edges between the two sections */
    --notch: 14px;

    width: min(900px, 100%);
    display: grid;
    grid-template-columns: 1fr 340px;
    border-radius: 15px;
    overflow: hidden;
  }

  .main {
    display: flex;
    flex-direction: column;
    gap: 30px;
    padding: 40px;
    background-color: var(--grey);
    /* An inset shadow gets clipped by the ticket's rounded corners, unlike a border that curves inward */
    box-shadow: inset 0 6px var(--red);
  }

  header {
    display: flex;
    flex-direction: column;
    gap: 10px;
  }

  h1 {
    font-size: max(28px, 16px + 1.5vw);
  }

  header p {
    color: var(--red);
    filter: brightness(1.4);
    font-size: 16px;
  }

  .details {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 25px 40px;
    padding-top: 30px;
    border-top: 1px solid #2e2e2e;
  }

  .wide {
    grid-column: 1 / -1;
  }

  dt,
  .label {
    margin-bottom: 8px;
    font-size: 12px;
    letter-spacing: 1.5px;
    color: #888;
  }

  /* The global reset makes every element bold, so spans don't inherit the weight from dd */
  dd,
  dd span {
    font-size: 18px;
    font-weight: normal;
  }

  .name {
    font-size: 24px;
    font-weight: bold;
  }

  .day {
    display: flex;
    justify-content: space-between;
    gap: 15px;
  }

  .day + .day {
    margin-top: 10px;
    padding-top: 10px;
    border-top: 1px solid #2e2e2e;
  }

  .day .time {
    color: #999;
  }

  .note {
    padding: 14px 16px;
    border-radius: 10px;
    background-color: rgb(235 214 47 / 0.08);
    color: #ccc;
    font-size: 14px;
    font-weight: normal;
    line-height: 1.4;
  }

  .note strong {
    color: var(--yellow);
  }

  .stub {
    position: relative;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 20px;
    padding: 40px 35px;
    background-color: #262626;
  }

  .stub::before,
  .stub::after {
    content: '';
    position: absolute;
    left: calc(-1 * var(--notch));
    width: calc(2 * var(--notch));
    height: calc(2 * var(--notch));
    border-radius: 50%;
    background-color: var(--black);
  }

  .stub::before {
    top: calc(-1 * var(--notch));
  }

  .stub::after {
    bottom: calc(-1 * var(--notch));
  }

  .qr {
    width: 100%;
    padding: 12px;
    border: 0;
    border-radius: 12px;
    background-color: var(--white);
    cursor: zoom-in;
  }

  .qr img,
  .qr-image {
    display: block;
    width: 100%;
    image-rendering: pixelated;
  }

  .code {
    font-size: 22px;
    letter-spacing: 5px;
    /* Cancels the spacing after the last letter, which would push the code off center */
    margin-right: -5px;
  }

  dialog {
    margin: auto;
    width: min(460px, 90vw);
    border: 0;
    border-radius: 15px;
    background-color: var(--white);
    color: var(--black);
  }

  dialog::backdrop {
    background-color: rgb(0 0 0 / 0.85);
  }

  .enlarged {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 15px;
    padding: 20px 30px 30px;
  }

  .enlarged .code {
    font-size: 28px;
  }

  .close {
    align-self: flex-end;
    margin-right: -10px;
    border: 0;
    background: none;
    cursor: pointer;
  }

  .close img {
    display: block;
    height: 22px;
  }

  @media (max-width: 600px) {
    .container {
      min-height: calc(100svh - 140px);
      align-items: flex-start;
    }
  }

  @container (max-width: 650px) {
    .ticket {
      --notch: 10px;

      grid-template-columns: 1fr;
      border-radius: 12px;
    }

    .main {
      gap: 20px;
      padding: 20px;
      box-shadow: inset 0 4px var(--red);
    }

    h1 {
      font-size: 26px;
    }

    header p {
      font-size: 14px;
    }

    .details {
      gap: 20px;
      padding-top: 20px;
    }

    .student {
      grid-column: 1 / -1;
    }

    dd,
    dd span {
      font-size: 16px;
    }

    .name {
      font-size: 20px;
    }

    .note {
      font-size: 13px;
    }

    .stub {
      gap: 15px;
      padding: 25px 20px;
    }

    .stub::before {
      top: calc(-1 * var(--notch));
      left: calc(-1 * var(--notch));
    }

    .stub::after {
      top: calc(-1 * var(--notch));
      bottom: auto;
      left: auto;
      right: calc(-1 * var(--notch));
    }

    .qr {
      max-width: 210px;
      padding: 10px;
    }

    .code {
      font-size: 20px;
    }
  }
</style>
