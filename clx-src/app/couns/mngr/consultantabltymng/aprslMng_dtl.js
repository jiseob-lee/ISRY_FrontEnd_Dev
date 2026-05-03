/************************************************
 * @파일명 : aprslMng_dtl.js
 * @프로그램명 :  
 * @작성자 : Jeong.Won.Je
 * @작성일자: 2022. 2. 14. 오후 4:46:35
 * @수정로그 : 
 * [일자, 수정자] 내용
 * - 수정 : 2022. 6. 15. Cha.Yoon.Hee 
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
    
//    //조회 서브미션 호출
//    util.Submit.send(app, "subList", function(pbSuccess){
//        if(pbSuccess) {
//            if(psStatus == "save"){
//                //갱신된 데이터가 조회되었습니다.
//                util.Msg.notify(app, "INF-M005");
//            }else{
//                //조회되었습니다.
//                util.Msg.notify(app, "INF-M001");
//            }
//        }
//    });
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
    
    if(voInitValue){
        
        var dmSearch = app.lookup("dmSearch");    
        dmSearch.setValue("RLVT_YR", voInitValue["RLVT_YR"]);                   // 해당년도
        dmSearch.setValue("EVL_GROUP_SE_CD", voInitValue["EVL_GROUP_SE_CD"]);   // 평가그룹    
        dmSearch.setValue("EVL_TME_SE_CD", voInitValue["EVL_TME_SE_CD"]);       // 회차선택
        dmSearch.setValue("EVFO_MNG_SN", voInitValue["EVFO_MNG_SN"]);           // 평가지관리일련번호
        
        console.log("voInitValue 111 ::::: " + voInitValue["mode"]);
        console.log("voInitValue 222 ::::: " + voInitValue["RLVT_YR"]);
        console.log("voInitValue 333 ::::: " + voInitValue["EVL_GROUP_SE_CD"]);
        console.log("voInitValue 444 ::::: " + voInitValue["EVL_TME_SE_CD"]);
        console.log("voInitValue 555 ::::: " + voInitValue["EVFO_MNG_SN"]);

        // 조회 서브미션 호출
        util.Submit.send(app, "subEvlSeMngInqList", function(pbSuccess){
            if(pbSuccess){
                //조회되었습니다.
                util.Msg.notify(app, "INF-M001");                
                util.Control.redraw(app, "grpData");
            }
        }); 
                
//        /*
//         * TODO 전달받은 initValue를 처리합니다.
//         * 바인딩된 데이터 셋, 맵에 initValue를 담아서 화면에 표시할 경우 redraw동작이 필요합니다. 
//         */        
//        util.Control.redraw(app, paCtlId);
    }
}



/*
 * "평가서관리" 버튼(btn1)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 * 평가서관리 버튼
 */
function onBtn1Click(/* cpr.events.CMouseEvent */ e){
    
    var btn1 = e.control;
    
    var objGrd    = app.lookup("grd1");
    var arr = [];
    var vnRowData = objGrd.getSelectedRow().getRowData();
    arr.push(vnRowData);
    var oRow = objGrd.getSelectedRowIndex();
    
    var vaEvlTrgtCnt = app.lookup("dsEvlSeMngInqList").getValue(oRow, "NMPR");
    
    var initValue = {
        mode:"U"
       , RLVT_YR          : app.lookup("dsEvlSeMngInqList").getValue(oRow, "RLVT_YR")
       , EVL_GROUP_SE_CD  : app.lookup("dsEvlSeMngInqList").getValue(oRow, "EVL_GROUP_TYPE_SE_CD")
       , EVL_TME_SE_CD    : app.lookup("dsEvlSeMngInqList").getValue(oRow, "EVL_TME_SE_CD")
       , EVFO_MNG_SN      : app.lookup("dsEvlSeMngInqList").getValue(oRow, "EVFO_MNG_SN")
       , APRAI_MNG_DTL_SN : app.lookup("dsEvlSeMngInqList").getValue(oRow, "APRAI_MNG_DTL_SN")
       , APRAI_ID         : app.lookup("dsEvlSeMngInqList").getValue(oRow, "APRAI_ID")
    }
    
    console.log("EVFO_MNG_SN ::::: " + app.lookup("dsEvlSeMngInqList").getValue(oRow, "EVFO_MNG_SN"));
    
    if (vaEvlTrgtCnt == "0") {
        
        util.Msg.alert(app, "평가 대상자가 없습니다.\n먼저 평가 대상자를 선택해주세요.", null, null, "안내");
        
    } else {
        
        util.Dialog.open(app, "app/couns/mngr/consultantabltymng/aprslMng_dtl_dtl", "평가서 관리", 940, 500, function(){
            doList("save");            
        }, initValue);
        
    }
    
}

/*
 * "닫기" 버튼(btn11)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 * 닫기버튼
 */
function onBtn11Click(e){
    var btn11 = e.control;
    
    app.close();
    
}
