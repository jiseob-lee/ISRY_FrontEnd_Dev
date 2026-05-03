/************************************************
 * @파일명 : caseOutcInsertPopup.js
 * @프로그램명 :  
 * @작성자 : Kang.Hwa.Young
 * @작성일자: 2022. 6. 30. 오후 5:23:55
 * @수정로그 : 
 * [일자, 수정자] 내용 
 ************************************************/
 
//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();
var untTaskwkSeCd = util.Auth.getUserInfo(app, "UNT_TASKWK").replace(",", "").replace(",", ""); // 단위업무
var sCaseMngNo = "";
var sCaseMngOdrno = "";
//=================================================================================
// [Function]
//================================================================================= 	

/**
 * 목록 데이터 조회 서브미션 호출
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doList(psStatus){
    
    //조회 서브미션 호출
    util.Submit.send(app, "subList", function(pbSuccess){
        if(pbSuccess) {
            var dmCrisisScrenn = app.lookup("dmCrisisScrenn");
            if(dmCrisisScrenn.getValue("CRISIS_SCRENN_YN") == "Y"){
                app.lookup("cbx1").checked = true;
            }
            if(dmCrisisScrenn.getValue("CLIENA_RPT_YN") == "Y"){
                app.lookup("cbx2").checked = true;
            }
            if(dmCrisisScrenn.getValue("OUTHFA_FTSPT_EXPMN_YN") == "Y"){
                app.lookup("cbx3").checked = true;
            }
            if(dmCrisisScrenn.getValue("ETC_CRISIS_SITTN_SGN_YN") == "Y"){
                app.lookup("cbx4").checked = true;
            }
            var cmnsinglefileupload = app.lookup("cmnsinglefileupload");
            var atfino = dmCrisisScrenn.getValue("ATFINO");
            if("" != atfino || undefined != atfino) {
                cmnsinglefileupload.setAppProperty("atfino", atfino);
                cmnsinglefileupload.setAppProperty("atcmflClNm", "0");
                cmnsinglefileupload.callAppMethod("getFiles");
            } else {
                cmnsinglefileupload.setAppProperty("atfino", "");
                cmnsinglefileupload.setAppProperty("atcmflClNm", "0");
                cmnsinglefileupload.callAppMethod("getFiles");
            }
            util.Control.redraw(app, "grpData");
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
    var dmCrisisScrenn = app.lookup("dmCrisisScrenn");
    sCaseMngNo = voInitValue.CASE_MNG_NO;
    sCaseMngOdrno = voInitValue.CASE_MNG_ODRNO;
    if(voInitValue){
        app.lookup("dmSearch").setValue("CASE_MNG_NO", sCaseMngNo);
        app.lookup("dmSearch").setValue("CASE_MNG_ODRNO", sCaseMngOdrno); 

    }
    
    // 화면 구성시 필요한 데이터 조회
    util.Submit.send(app, 'subOnload', function(pbSuccess) {
        if (pbSuccess) {
            doList();
        }
    });
    
}

/*
 * "닫기" 버튼(btn8)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn8Click(e){
    var btn8 = e.control;
    app.close();
}

/*
 * "설문상세보기" 버튼(btn4)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn4Click(e){
    var btn4 = e.control;
    var dmCrisisScrenn = app.lookup("dmCrisisScrenn");
    var chilIltrtQustnbTypeSeCd = dmCrisisScrenn.getValue("CHIL_ILTRT_QUSTNB_TYPE_SE_CD"); // 아동학대설문지유형구분코드
    var rowIdx = 0;
    var qustnbTmptMngNo = dmCrisisScrenn.getValue("QUSTNB_TMPT_MNG_NO");
    var qustnbMngNo = dmCrisisScrenn.getValue("QUSTNB_MNG_NO");
    var srvyRspnsMngNo = dmCrisisScrenn.getValue("SRVY_RSPNS_MNG_NO");
    var popTitle = "";
    if(ValueUtil.isNull(qustnbTmptMngNo)){
        util.Msg.alert(app, "등록된 설문이 없습니다.");
        return;
    }
    // 해당없음, 고위험군
    inspSrvylPop(rowIdx, qustnbTmptMngNo, qustnbMngNo, srvyRspnsMngNo, popTitle, "", "N");
}

/*
 * 설문 팝업 호출
 */
function inspSrvylPop(row, qustnbTmptMngNo, qustnbMngNo, srvyRspnsMngNo, inspSrvyNm, grdId, sucdeItrvwRcordpYn){
    
    var initValue = { "QUSTNB_MNG_NO"      : qustnbMngNo,
                      "QUSTNB_TMPT_MNG_NO" : qustnbTmptMngNo,
                      "SRVY_RSPNS_MNG_NO"  : srvyRspnsMngNo,
                      "CASE_MNG_NO"        : sCaseMngNo,
                      "CASE_MNG_ODRNO"     : sCaseMngOdrno,
                      "READONLY"           : true
                    };

    util.Dialog.open(app, "app/drmgs/case/occpSurvshtDtlPopup", inspSrvyNm, 940, 760, function(e) {

    }, initValue);
}