/************************************************
 * @파일명 : itgcm_sc_pop_011.js
 * @프로그램명 :  
 * @작성자 : Lee.Seung.Yeon
 * @작성일자: 2022. 10. 25. 오전 08:39:02
 * @수정로그 : 
 * [일자, 수정자] 내용
 *  
 ************************************************/
 
//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();

var sTrprInfoNo = "";

//=================================================================================
// [Function]
//================================================================================= 	

/**
 * 목록 데이터 조회 서브미션 호출
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doList(psStatus){

    util.DataSet.clear(app, "dsFamCnsttList");

    //조회 서브미션 호출
    util.Submit.send(app, "subList", function(pbSuccess){
        if(pbSuccess) {
            //조회되었습니다.
            util.Msg.notify(app, "INF-M001");

            app.lookup("grpData").redraw();
            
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

        sTrprInfoNo = voInitValue.TRPR_INFO_NO;
//        console.log("대상자정보번호 : " + sTrprInfoNo);

        util.DataMap.clear(app, "dmSearch");
        util.DataMap.setValue(app, "dmSearch", "TRPR_INFO_NO", sTrprInfoNo);

        doList();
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
