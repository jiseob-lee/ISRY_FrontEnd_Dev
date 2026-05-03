/************************************************
 * @파일명 : eduDashBoard.js
 * @프로그램명 : 교육청 메인화면
 * @작성자 : Hee Sung Yoon
 * @작성일자: 2022. 9. 13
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
 * 목록 데이터 조회
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doList() {
    //조회 서브미션 호출
    var today = new Date();
    var year = today.getFullYear();
    var month = ("0" + (today.getMonth() + 1)).slice(-2);
    var lastDay = new Date(year, month, 0).getDate();
    today.setMonth(today.getMonth() - 11);
    var fromYear = today.getFullYear();
    var fromMonth = ("0" + (today.getMonth() + 1)).slice(-2);
    var chartTitle = "<조치결과 현황[" + fromYear + "." + fromMonth + " ~ "+ year + "." + month +"]>";
    
    app.lookup("cmnChartCirclePie").setAppProperty("title", chartTitle);
    
    chartTitle = "<연계 현황[" + fromYear + "." + fromMonth + " ~ "+ year + "." + month +"]>";
    app.lookup("chartVerticalBar").setAppProperty("title", chartTitle);
    var dmSearch = app.lookup("dmSearch");
    var fromDate = fromYear + fromMonth + "01";
    var toDate = year + month + lastDay;
    dmSearch.setValue("START_DATE", fromDate);
    dmSearch.setValue("END_DATE", toDate);
    util.Submit.send(app, "subList", function(pbSuccess) {
        if (pbSuccess) {
            //util.Control.redraw(app, "grpEdu");            
            app.lookup("cmnChartCirclePie").pushData();
            app.lookup("chartVerticalBar").pushData();
            
            // 신규등록 건수와 기타의 차이 확인해서 수정
            var dsLatelyLink = app.lookup("dsLatelyLink");
            for(var i = 0; i < dsLatelyLink.getRowCount(); i++){
                dsLatelyLink.setValue(i, "ETC", 0);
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
function onBodyLoad( /* cpr.events.CEvent */ e) {
    /*공통 서비스 호출 (공통코드, 현재일자 등)*/
//    util.Submit.send(app, "subOnLoad", function(pbSuccess) {
//        
//        if (pbSuccess) {
//            
//        }
//            
//    });
    doList();
}

/*
 * "+더보기" 아웃풋에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 * 공지사항
 */
function onOutputClick(e){
    var output = e.control;
    util.openMainMenu(app, "app/exam/demo/itgBrd/itgNtcBrd/itgNtcBrdList", "공지사항", function(pcEmb) {
        if (typeof pcEmb.isFloated == "function") {
            pcEmb.ready(function() {
                pcEmb.setAppProperties({
    
                });
            })
        } else {
            pcEmb.setAppProperties({

            });
        }
    });
}

/*
 * "+더보기" 아웃풋에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 * 최근등록현황
 */
function onOutputClick2(e){
    var output = e.control;
    util.openMainMenu(app, "app/drmgs/link/drmgsEduUploadList", "최근등록현황", function(pcEmb) {
        if (typeof pcEmb.isFloated == "function") {
            pcEmb.ready(function() {
                pcEmb.setAppProperties({
    
                });
            })
        } else {
            pcEmb.setAppProperties({

            });
        }
    });
}
