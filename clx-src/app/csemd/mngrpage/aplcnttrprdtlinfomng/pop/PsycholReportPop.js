/************************************************
 * @파일명 : PsycholReportPop.js
 * @프로그램명 :  
 * @작성자 : Park.Seong.Won
 * @작성일자: 2022. 9. 14. 오전 9:04:49
 * @수정로그 : 
 * [일자, 수정자] 내용 
 ************************************************/
//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();
var userId = util.Auth.getUserInfo(app, "USER_ID"); // 사용자ID
var userNm = util.Auth.getUserInfo(app, "USER_NM"); // 사용자명
var userNo = util.Auth.getUserInfo(app, "ENFSN_NO"); // 종사자번호
var userInstNo = util.Auth.getUserInfo(app, "INST_NO"); // 종사자기관번호
var vsFormat = app.getAppProperty("format");
var vdTodayDate = moment().format(vsFormat); // 오늘일자
var vsToday = moment().subtract(0, "months").format("YYYYMMDD"); // 오늘일자(YYYYMMDD)
var untTaskwk = util.Auth.getUserInfo(app, "UNT_TASKWK").replace(",", "").replace(",", "");

//=================================================================================
// [Function]
//================================================================================= 
// 상세화면 호출
function doDtlList(psStatus) {
    util.Submit.send(app, "subList", function(pbSuccess) {
        if (pbSuccess) {
            util.Control.redraw(app, "grpData");
            var rrno = app.lookup("dsResultInfo").getValue(0, "RRNO_ENCPT");
            app.lookup("dsResultInfo").setValue(0, "RRNO_ENCPT", rrno.substr(0, 6) + "-" + rrno.substr(6, 7));
            
            if (psStatus == "save") {
                //갱신된 데이터가 조회되었습니다.
                util.Msg.notify(app, "INF-M005");
            } else {
                //조회되었습니다.
                util.Msg.notify(app, "INF-M001");
            }
            
        }
    });
}

/**
 * 목록화면에서 전달받은 정보구성
 ** @param {"MDI" | "Tab"} psType 게시글 상세 조회 타입
 * @param {any} poData 데이터
 */
function setDtlData(poType, poData) {
    var voDsReportList = app.lookup("dsReportList");
    var voDsResultInfo = app.lookup("dsResultInfo");
    var voDmDtlParam = app.lookup("dmDtlParam");
    
    // 데이터 초기화
    voDsReportList.clear();
    voDsResultInfo.clear();
    voDmDtlParam.clear();
    voDmDtlParam.build(poData);
    
    // 목록버튼 visible 처리
    if (poType == "MDI")
        util.Control.setVisible(app, true, "btnDtlList");
    else if (poType == "Tab")
        util.Control.setVisible(app, false, "btnDtlList");
    
    // 온로드서브미션에 권한구분코드 파라미터 추가
    app.lookup("subOnload").addParameter("AUTHRT_SE_CD", util.Auth.getUserInfo(app, "AUTHRT_SE_CD"));
    
    // 온로드 서브미션
    util.Submit.send(app, "subOnload", function(pbSuccess) {
        if (pbSuccess) {
            doDtlList();
        }
    });
    
}
exports.setDtlData = setDtlData;

//=================================================================================
// [Control Event Function]
//=================================================================================

/*
 * "목록" 버튼(btnDtlList)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnDtlListClick2(e) {
    var voHostApp = app.getHostAppInstance();
    
    if (voHostApp.hasAppMethod("selectMdiItem")) {
        voHostApp.callAppMethod("selectMdiItem", 1);
    }
}

/*
 * "출력" 버튼(btnList)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnListClick(e) {
    var btnList = e.control;
    var voDmRenu = app.lookup("dmRenu");
    util.Submit.send(app, "subCrtfIssuMngNo", function(pbSuccess) {
        voDmRenu.setValue('NM_DECPT', app.lookup('dsResultInfo').getValue(0, "TRPR_NM"));
        voDmRenu.setValue('TRPR_INFO_NO', app.lookup('dsResultInfo').getValue(0, "TRPR_INFO_NO"));
        voDmRenu.setValue('CASE_MNG_NO', app.lookup('dsResultInfo').getValue(0, "CASE_MNG_VIEW").split('-')[0]);
        voDmRenu.setValue('CASE_MNG_ODRNO', app.lookup('dsResultInfo').getValue(0, "CASE_MNG_VIEW").split('-')[1]);
        voDmRenu.setValue('RRNO_ENCPT', app.lookup('dsResultInfo').getValue(0, "RRNO_ENCPT")); //주민번호복호화
        voDmRenu.setValue("CRTF_SE_CD", "20"); // 20 : 심리평가 결과 보고서
        
        app.lookup("dsReportList").forEachOfUnfilteredRows(function(dataRow) {
            switch (dataRow.getValue("TRPR_REL_SE_CD")) {
                case '11':
                    voDmRenu.setValue('SRVY_RSPDNT_NM1', dataRow.getValue("SRVY_RSPDNT_NM")); //설문응답자명(대상자)
                    break;
                case '12':
                    voDmRenu.setValue('SRVY_RSPDNT_NM2', dataRow.getValue("SRVY_RSPDNT_NM")); //설문응답자명(대상자)
                    break;
                    
                case '13':
                    voDmRenu.setValue('SRVY_RSPDNT_NM3', dataRow.getValue("SRVY_RSPDNT_NM")); //설문응답자명(대상자)
                    break;
                    
                case '14':
                    voDmRenu.setValue('SRVY_RSPDNT_NM4', dataRow.getValue("SRVY_RSPDNT_NM")); //설문응답자명(대상자)
                    break;
                    
                case '15':
                    voDmRenu.setValue('SRVY_RSPDNT_NM5', dataRow.getValue("SRVY_RSPDNT_NM")); //설문응답자명(대상자)
                    break;
                    
                default:
                    break;
            }
        });
        var initValue = voDmRenu.getDatas();
        
        util.Dialog.open(app, "app/itgcms/crtfmng/crtfissu/clipReportPop", "증명서 출력", 940, 760, function() {
            
        }, initValue);
    });
}