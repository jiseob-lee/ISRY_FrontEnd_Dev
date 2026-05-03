/************************************************
 * drmgs-test.js
 * Created at 2021. 11. 26. 오후 4:20:12.
 *
 * @author Jeong.Won.Je
 ************************************************/
 
//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();

//=================================================================================
// [Function]
//================================================================================= 


//=================================================================================
// [Control Event Function]
//=================================================================================

/*
 * 루트 컨테이너에서 init 이벤트 발생 시 호출.
 * 앱이 최초 구성될 때 발생하는 이벤트 입니다.
 */
function onBodyInit(/* cpr.events.CEvent */ e){
    
}


/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(/* cpr.events.CEvent */ e){
    
//    app.lookup("subTest1").send();

}



///*
// * 그리드에서 cell-click 이벤트 발생 시 호출.
// * Grid의 Cell 클릭시 발생하는 이벤트.
// */
//function onGrd1CellClick(/* cpr.events.CGridMouseEvent */ e){
//    /** 
//     * @type cpr.controls.Grid
//     */
//    var grd1 = e.control;
//    
//    var column = e.columnName;
//    
//    if (column == null){
//        
//    }
//    else {
//        util.Dialog.open(app, "app/drmgs/drmgs_test01_detailPop", "940", "760", function(){});
//    }
//}


///*
// * "등록" 버튼(btn4)에서 click 이벤트 발생 시 호출.
// * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
// */
//function onBtn4Click(/* cpr.events.CMouseEvent */ e){
//    /** 
//     * @type cpr.controls.Button
//     */
//    var btn4 = e.control;
//    
//    util.Dialog.open(app, "app/drmgs/test/drmgs_test01_regiPop", "940", "760", function(){});
//}


/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회버튼 클릭시 이벤트
 */
function onBtnSearch2Search(/* cpr.events.CUIEvent */ e){
    /** 
     * @type udc.com.comBtnSearch
     */
    var btnSearch2 = e.control;
    
    util.Submit.send(app, "subTest1", function(pbSuccess){
        if(pbSuccess){
            
        }
    });
}



///*
// * "활동실적" 버튼(btn1)에서 click 이벤트 발생 시 호출.
// * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
// */
//function onBtn1Click2(/* cpr.events.CMouseEvent */ e){
//    /** 
//     * @type cpr.controls.Button
//     */
//    var btn1 = e.control;
//    
//    util.Dialog.open(app, "app/drmgs/test/drmgs_test01_activePop", "940", "760", function(){});
//}


///*
// * "활동실적" 버튼(btn4)에서 click 이벤트 발생 시 호출.
// * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
// */
//function onBtn4Click2(/* cpr.events.CMouseEvent */ e){
//    /** 
//     * @type cpr.controls.Button
//     */
//    var btn4 = e.control;
//    
//    util.Dialog.open(app, "app/couns/mngr/consultantAbltyMng/flfmtRlvneEvl_reg", "연계사례 등록활동실적", 940, 760, function(){
//        
//        
//    });
//}




/*
 * "활동실적" 버튼(btn1)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn1Click(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.Button
     */
    var btn1 = e.control;
         
      util.Dialog.open(app, "app/drmgs/test/drmgs_test01_activePop", "발굴활동실적", 940, 760, function(){
//       util.Dialog.open(app, "app/couns/mngr/consultantAbltyMng/flfmtRlvneEvl_reg", "연계사례 등록활동실적", 940, 760, function(){ 
        
    });
    
}


/*
 * "등록" 버튼(btn4)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn4Click(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.Button
     */
    var btn4 = e.control;
          util.Dialog.open(app, "app/drmgs/test/drmgs_test01_regiPop", "발굴등록", 940, 760, function(){
     });
}
