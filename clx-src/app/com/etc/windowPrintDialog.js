/************************************************
 * windowPrintDialog.js
 * Created at 202. 3. 18. 오후 3:58:43.
 *
 * @author You MinSang
 ************************************************/

/*
 * Body에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad( /* cpr.events.CEvent */ e) {
    
    var title = cpr.core.Platform.INSTANCE.getParameter("TITLE");
    
    if(title){
       document.title = title; 
    }    
    
    setTimeout(function() {
        //인쇄창 열고, 인쇄창이 닫히면 window 닫기.
        window.print();
        window.focus();
        
        window.close();
    }, 100);
    
}

/*
 * 루트 컨테이너에서 init 이벤트 발생 시 호출.
 * 앱이 최초 구성될 때 발생하는 이벤트 입니다.
 */
function onBodyInit( /* cpr.events.CEvent */ e) {
  
    // 부모화면에서 전달받은 canvas 데이터
    var canvas = cpr.core.Platform.INSTANCE.getParameter("CANVAS");    
    app.lookup("imgCanvas").src = "data:image/png;base64" + canvas;
}