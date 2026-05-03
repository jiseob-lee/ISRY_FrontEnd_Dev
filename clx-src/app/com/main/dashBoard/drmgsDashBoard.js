/************************************************
 * @파일명 : caseInqList.js
 * @프로그램명 :  
 * @작성자 : You.Chi.Hoon
 * @작성일자: 2022. 5. 20. 오후 3:16:27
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
    util.Submit.send(app, "subList", function(pbSuccess) {
        if (pbSuccess) {
            setDate("dsNotice");
            setDate("dsReference");
            setDate("dsAreaNotice");
            setDate("dsAreaReference");
            setDate("dsFaq");
            setDate("dsInquiry");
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
 * 지역별정보공유
 */
function onOutputClick2(e){
    var output = e.control;
    util.openMainMenu(app, "app/exam/demo/itgBrd/itgRgnNtcBrd/itgRgnNtcBrdList", "지역별정보공유", function(pcEmb) {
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
 * FAQ
 */
function onOutputClick3(e){
    var output = e.control;
    util.openMainMenu(app, "app/exam/demo/itgBrd/itgFaqBrd/itgFaqBrdList", "FAQ", function(pcEmb) {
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
 * 자료실
 */
function onOutputClick4(e){
    var output = e.control;
    util.openMainMenu(app, "app/exam/demo/itgBrd/itgLibBrd/itgLibBrdList", "자료실", function(pcEmb) {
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
 * 지역별자료공유
 */
function onOutputClick5(e){
    var output = e.control;
    util.openMainMenu(app, "app/exam/demo/itgBrd/itgRgnLibBrd/itgRgnLibBrdList", "지역별자료공유", function(pcEmb) {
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
 * 문의사항
 */
function onOutputClick6(e){
    var output = e.control;
    util.openMainMenu(app, "app/exam/demo/itgBrd/itgQnaBrd/itgQnaBrdList", "문의사항", function(pcEmb) {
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
 * "+더보기" 아웃풋(opt6)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onOpt6Click(e){
    var opt6 = e.control;
    util.openMainMenu(app, "app/itgcm/casemng/uneart/linkRcptList", "연계접수목록", function(pcEmb) {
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
 * "+더보기" 아웃풋(opt7)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onOpt7Click(e){
    var opt7 = e.control;
    util.openMainMenu(app, "app/itgcm/casemng/uneart/linkRcptList", "연계접수목록", function(pcEmb) {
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
 * "+더보기" 아웃풋(opt10)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onOpt10Click(e){
    var opt10 = e.control;
    util.openMainMenu(app, "app/itgcm/casemng/uneart/linkRcptList", "연계접수목록", function(pcEmb) {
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

function setDate(dataSet){
    var ds = app.lookup(dataSet);
    for(var i = 0; i < ds.getRowCount(); i++){
        var pstgBgngYmd = ds.getValue(i, "PSTG_BGNG_YMD");
        if(pstgBgngYmd.length == 8){
            pstgBgngYmd = pstgBgngYmd.substr(0,4) + "." + pstgBgngYmd.substr(4,2) + "." + pstgBgngYmd.substr(6,2);
            ds.setValue(i, "PSTG_BGNG_YMD", pstgBgngYmd);
        }
    }
    ds.setRowStateAll(cpr.data.tabledata.RowState.UNCHANGED);
}