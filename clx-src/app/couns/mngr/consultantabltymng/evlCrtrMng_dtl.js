/************************************************
 * @파일명 : evlCrtrMng_dtl.js
 * @프로그램명 :  
 * @작성자 : Jeong.Won.Je
 * @작성일자: 2022. 2. 14. 오전 11:18:07
 * @수정로그 : 
 * [일자, 수정자] 내용 
 * - 디자인 : lee.sangtek 2022-06-15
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
    
    //조회 서브미션 호출
    util.Submit.send(app, "subEvfoCrtrMngBassInfo", function(pbSuccess){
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

/**
 * 데이터 저장 서브미션 호출
 */
function doSave(){
    
    // 데이터 변경사항이 없을시 "변경된 데이터가 없습니다" 출력
    if (!util.Grid.isModified(app, "grdId", "MSG")) return false;
    
    // 그리드 내 컬럼 유효성 체크
    if (!util.validate(app, "grdId")) return false;
    
    // 저장 서브미션 호출
    util.Submit.send(app, "subSave", function(pbSuccess){
        if(pbSuccess){
            doList("save");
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
    
    console.log("voInitValue 000 ::::: " + voInitValue["EVFO_MNG_SN"]);
    console.log("voInitValue 111 ::::: " + voInitValue["EVL_PRVSON"]);
    
    if(voInitValue){
        var dmSearch = app.lookup("dmSearch");    
        dmSearch.setValue("EVFO_MNG_SN", voInitValue["EVFO_MNG_SN"]);           // 평가지관리일련번호
        dmSearch.setValue("PIVOT_COL"  , voInitValue["PIVOT_COL"]);             // 항목명
           
        // 조회 서브미션 호출
        util.Submit.send(app, "subEvfoCrtrMngBassInfo", function(pbSuccess){
            if(pbSuccess){
                
                app.lookup("dmEvfoCrtrMngBassInfo").setValue("EVL_PRVSON", voInitValue["EVL_PRVSON"]); // 평가항목
                
                //조회되었습니다.
                util.Msg.notify(app, "INF-M001");
                util.Control.redraw(app, "grpData");
                util.Control.redraw(app, "grd1");
                
                doList("save")
            }
        });
        
        /*
         * TODO 전달받은 initValue를 처리합니다.
         * 바인딩된 데이터 셋, 맵에 initValue를 담아서 화면에 표시할 경우 redraw동작이 필요합니다. 
         */        
//        util.Control.redraw(app, paCtlId);
    }
}



/*
 * "닫기" 버튼(btnClose)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnCloseClick(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.Button
     */
    var btnClose = e.control;
    
    app.close();
}


/*
 * "등록" 버튼(btn9)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 * 등록버튼
 */
function onBtn9Click(/* cpr.events.CMouseEvent */ e){
    
    /** 
     * @type cpr.controls.Button
     */
    var btn9 = e.control;
    
    var initValue = {
        mode:"I"
       , RLVT_YR          : app.lookup("dmEvfoCrtrMngBassInfo").getValue("RLVT_YR")
       , EVL_GROUP_SE_CD  : app.lookup("dmEvfoCrtrMngBassInfo").getValue("EVL_TME_SE_CD")
       , EVL_TME_SE_CD    : app.lookup("dmEvfoCrtrMngBassInfo").getValue("EVL_GROUP_SE_CD")  
       , EVFO_MNG_SN      : app.lookup("dmEvfoCrtrMngBassInfo").getValue("EVFO_MNG_SN")
       , PIVOT_COL        : app.lookup("dmSearch").getValue("PIVOT_COL")
//       , CHKLST_MNG_SN    : app.lookup("dmEvfoCrtrMngBassInfo").getValue("CHKLST_MNG_SN") 
//       , QUEST_NO         : app.lookup("dmEvfoCrtrMngBassInfo").getValue("QUEST_NO")  
    }

    util.Dialog.open(app, "app/couns/mngr/consultantabltymng/evlCrtrMng_reg", "평가기준 추가", 500, 210, function(){
        doList("save");     
    }, initValue);
}

/*
 * "수정" 버튼(btn10)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 * 수정버튼
 */
function onBtn10Click2(e){
    /** 
     * @type cpr.controls.Button
     */
    var btn1 = e.control;
    
    
    var objGrd    = app.lookup("grd1");
    var arr = [];
    var vnRowData = objGrd.getSelectedRow().getRowData();
    arr.push(vnRowData);
    var oRow = objGrd.getSelectedRowIndex();
    
     var initValue = {
        mode:"U"
       , CHKLST_QUEST_SN  : app.lookup("dsEvfoCrtrMngList").getValue(oRow, "CHKLST_QUEST_SN")
       , CHKLST_GROUP_SN  : app.lookup("dsEvfoCrtrMngList").getValue(oRow, "CHKLST_GROUP_SN")       
    }
    
    console.log("수정버튼 000 ::::: " + app.lookup("dsEvfoCrtrMngList").getValue(oRow, "CHKLST_QUEST_SN"));
    
    util.Dialog.open(app, "app/couns/mngr/consultantabltymng/evlCrtrMng_upd", "평가기준 수정", 500, 210, function(){
        doList("save");            
    }, initValue);
    
}

/*
 * "삭제" 버튼(btn11)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 * 삭제버튼
 */
function onBtn11Click(e){
    var btn11 = e.control;
    
    var objGrd    = app.lookup("grd1");
    var arr = [];
    var vnRowData = objGrd.getSelectedRow().getRowData();
    arr.push(vnRowData);
    var oRow = objGrd.getSelectedRowIndex();
    
    console.log("삭제 111 Crtr ::::::::::::::::" + app.lookup("dsEvfoCrtrMngList").getValue(oRow, "CHKLST_QUEST_SN"));
    console.log("삭제 222 Crtr ::::::::::::::::" + app.lookup("dsEvfoCrtrMngList").getValue(oRow, "CHKLST_GROUP_SN"));
    
    var dmDelete = app.lookup("dmDelete");    
        dmDelete.setValue("CHKLST_QUEST_SN", app.lookup("dsEvfoCrtrMngList").getValue(oRow, "CHKLST_QUEST_SN"));    
        dmDelete.setValue("CHKLST_GROUP_SN", app.lookup("dsEvfoCrtrMngList").getValue(oRow, "CHKLST_GROUP_SN"));
    
    util.Msg.confirm(app, "CRM-M002", null, function() {       
        util.DataSet.deleteRow(app, "dsEvfoCrtrMngList", oRow);
        
        // 삭제 서브미션 호출
        util.Submit.send(app, "subEvfoCrtrMngDelete", function(pbSuccess){
            if(pbSuccess){
                doList("save");
            }
        });        
    });
    
}
