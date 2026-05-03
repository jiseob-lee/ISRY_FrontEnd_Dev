/************************************************
 * @파일명 : itgcm_sc_pop_010.js
 * @프로그램명 :  
 * @작성자 : Song.Young.Il
 * @작성일자: 2022. 7. 22. 오전 11:30:02
 * @수정로그 : 
 * [일자, 수정자] 내용 
 - 수정 : 2022. 8. 10. Lee.Seung.Yeon  
 ************************************************/
 
//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();

//=================================================================================
// [Function]
//================================================================================= 	

///**
// * 목록 데이터 조회 서브미션 호출
// * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
// */
//function doList(psStatus){
//    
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
//}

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

        var objDs = voInitValue.objDs;
        objDs.copyToDataSet(app.lookup("dsList"));
        app.lookup("dsList").setRowStateAll(cpr.data.tabledata.RowState.UNCHANGED);

        //DATA 건수 셋팅
        app.lookup("comGridTitle5").setAppProperty("rowCount", objDs.getRowCount());

        // 지원종료일자/지원시작일자 기준 정렬
        app.lookup("dsList").setSort("SPRT_END_YMD desc, SPRT_BGNG_YMD desc");

        app.lookup("grpData").redraw();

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
function onBtnCloseClick(e){

    var btnClose = e.control;
    
    app.close();
}
