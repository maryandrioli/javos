<div class="top-logo">
  <a class="logo-brand" href="<?= base_url(); ?>">
    <img src="<?= base_url('public/images/javos-logo.png'); ?>"/>
  </a>
</div>
<nav class="navbar main-nav">
  <ul>
    <?php if($this->session->userdata('user')): ?>
      <?php if($this->session->userdata('is_admin')): ?>
        <li><a href="<?= base_url('gerenciador/admin'); ?>">Admin</a></li>
      <?php endif; ?>
      <li><a href="<?= base_url('gerenciador'); ?>">Meus Jogos</a></li>
      <li><a href="<?= base_url('gerenciador/minha-conta'); ?>">Minha conta</a></li>
    <?php else: ?>
      <li><a href="<?= base_url('criar-conta'); ?>">Criar conta</a></li>
      <li><a href="<?= base_url('login'); ?>">Login</a></li>
    <?php endif; ?>
    <li><a href="<?= base_url('jogos'); ?>">Jogos</a></li>
    <li><a href="<?= base_url('sobre'); ?>">Sobre</a></li>
    <li><a href="<?= base_url('contato'); ?>">Contato</a></li>
    <?php if($this->session->userdata('user')): ?>
    <li><a href="<?= base_url('sair'); ?>">Sair</a></li>
    <?php endif; ?>
  </ul>
</nav>
