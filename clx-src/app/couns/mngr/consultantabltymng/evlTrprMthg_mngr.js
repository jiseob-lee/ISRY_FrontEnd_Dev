/************************************************
 * @파일명 : evlTrprMthg_mngr.js
 * @프로그램명 :  
 * @작성자 : Jeong.Won.Je
 * @작성일자: 2022. 2. 14. 오후 3:23:16
 * @수정로그 : 
 * [일자, 수정자] 내용 
 * - 디자인 : lee.sangtek 2022-06-14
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
    util.Submit.send(app, "subEvlTrprMatchingList", function(pbSuccess){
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
    console.log("평가자-평가대상자 매칭 ::::: " + voInitValue["EVFO_MNG_SN"]);
    
    if(voInitValue){
        
        var dmSearch = app.lookup("dmSearch");    
        dmSearch.setValue("RLVT_YR", voInitValue["RLVT_YR"]);                   // 해당년도            
        dmSearch.setValue("EVL_TME_SE_CD", voInitValue["EVL_TME_SE_CD"]);       // 회차선택
        dmSearch.setValue("EVFO_MNG_SN", voInitValue["EVFO_MNG_SN"]);           // 평가지관리일련번호
        
        console.log("EVL_GROUP_SE_CD 000 ::::: " + voInitValue["EVL_GROUP_SE_CD"]);
        
         // 조회 서브미션 호출
        util.Submit.send(app, "subEvlTrprMatchingList", function(pbSuccess){
            if(pbSuccess){    
                                                            
                //조회되었습니다.
                util.Msg.notify(app, "INF-M001");
                util.Control.redraw(app, "grpData");
            }
        }); 
    }
    
}



/*
 * "매칭하기" 버튼(btn1)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 * 매칭하기 버튼
 */
function onBtn1Click(/* cpr.events.CMouseEvent */ e){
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
       , EVFO_MNG_SN            : app.lookup("dsEvlTrprMatchingList").getValue(oRow, "EVFO_MNG_SN")
       , APRAI_MNG_DTL_SN       : app.lookup("dsEvlTrprMatchingList").getValue(oRow, "APRAI_MNG_DTL_SN")
       , APRAI_ID               : app.lookup("dsEvlTrprMatchingList").getValue(oRow, "APRAI_ID")
       , APRAI_NM_ENCPT         : app.lookup("dsEvlTrprMatchingList").getValue(oRow, "APRAI_NM_ENCPT")
       , EVL_GROUP_TYPE_SE_CD   : app.lookup("dsEvlTrprMatchingList").getValue(oRow, "EVL_GROUP_TYPE_SE_CD")
    }
    
    util.Dialog.open(app, "app/couns/mngr/consultantabltymng/cmmnsMthg", "평가대상자 매칭", 400, 400, function(){
        doList("save")        
    },initValue);
}

/*
 * "닫기" 버튼(btn9)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 * 닫기버튼
 */
function onBtn9Click(e){
    var btn9 = e.control;
    
    app.close();
    
}
