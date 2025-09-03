import { Component, OnInit } from '@angular/core';
import { NavComponent } from '../nav/nav.component';
import { Stats, StatService } from '../../services/stat.service';

@Component({
  selector: 'app-home',
  imports: [NavComponent],
  templateUrl: './home.html',
  styleUrl: './home.scss'
})
export class Home implements OnInit {



  ngOnInit(): void {

  }


}
