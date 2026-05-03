/************************************************
 * @파일명 : LinkResrceInstChcPopup.js
 * @프로그램명 :  
 * @작성자 : Kim.Seong.Ok
 * @작성일자: 2022. 6. 14. 오후 3:22:51
 * @수정로그 : 
 * [일자, 수정자] 내용 
 ************************************************/
 
//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();

//=================================================================================
// [Function]
//================================================================================= 	

/**
 * 목록 데이터 조회 서브미션 호출
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doList(psStatus){
    
    // 재조회시 페이지 번호 초기화
    app.lookup("dmPage").setValue("pageNo", 1);
    
    //조회 서브미션 호출
    util.Submit.send(app, "subList", function(pbSuccess){
        if(pbSuccess) {
            if(psStatus == "save"){
                //갱신된 데이터가 조회되었습니다.
                util.Msg.notify(app, "INF-M005");
            }else{
                //조회되었습니다.
                util.Msg.notify(app, "INF-M001");
            }
        }
    });
    
}


//=================================================================================
// [Control Event Function]
//=================================================================================


/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(/* cpr.events.CEvent */ e){

    var voInitValue = app.getHostProperty("initValue");
    
    if(voInitValue){
        
        /*
         * TODO 전달받은 initValue를 처리합니다.
         * 바인딩된 데이터 셋, 맵에 initValue를 담아서 화면에 표시할 경우 redraw동작이 필요합니다. 
         */        
        //util.Control.redraw(app, paCtlId);
    }
    
    
    /*공통 서비스 호출 (공통코드, 현재일자 등)*/
    util.Submit.send(app, "subOnload", function(pbSuccess) {
        
        if (pbSuccess) {
            
            // 검색조건, 서비스내용 select box 초기값 셋팅
            //util.Control.setValue(app, "cmb2", "00");
            app.lookup("cmb2").selectItem(0);
            app.lookup("dsSrvcCnSeCd2").selectItem(0);
            
            // 조회 버튼 클릭               
            util.ComUdcBtn.dispatchEvent(app, "btnSearch", "click");
        }
        
        
    });
    
    
}

/*
 * 그리드에서 cell-click 이벤트 발생 시 호출.
 * Grid의 Cell 클릭시 발생하는 이벤트.
 */
function onGrdListCellClick(e){
    var grdList = e.control;
    
    var vnRowIdx = util.Grid.getIndex(app, "grdList");
    
    // 선택된 기관명, 기관번호 외 데이터 전달
    var returnValue = {
        
        selectedInstNo : util.DataSet.getValue(app, "dsList", vnRowIdx, "INST_NO"),
        selectedInstNm : util.DataSet.getValue(app, "dsList", vnRowIdx, "INST_NM")
        
    }
    app.close(returnValue);
}

/*
 * "닫기" 버튼(btn2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn2Click(e){
    var btn2 = e.control;
    
    app.close();
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회 버튼 클릭시 이벤트
 */
function onBtnSearchSearch(e){
    var btnSearch = e.control;
    
    doList();
}
